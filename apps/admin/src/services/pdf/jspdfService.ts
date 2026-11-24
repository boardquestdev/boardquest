import { jsPDF } from "jspdf";
import html2canvas from "html2canvas-pro";

export interface JsPdfExportOptions {
  filename?: string;
  orientation?: "portrait" | "landscape";
  format?: "a4" | "letter" | "legal";
}

/**
 * Robust HTML to PDF exporter utilizing jsPDF and html2canvas-pro.
 * Correctly scales and pages documents with high-fidelity multi-page rendering,
 * eliminating blank page issues and preserving styling, colors, and layout.
 */
export async function exportHtmlWithJsPdf(
  source: string | HTMLElement,
  options: JsPdfExportOptions = {}
): Promise<jsPDF> {
  const orientation = options.orientation || "portrait";
  const filename = options.filename
    ? options.filename.endsWith(".pdf")
      ? options.filename
      : `${options.filename}.pdf`
    : `BoardQuest_Export_${new Date().toISOString().slice(0, 10)}.pdf`;

  const isLandscape = orientation === "landscape";
  // Target width in px at 96 DPI: A4 landscape = ~1122px, portrait = ~794px
  const windowWidth = isLandscape ? 1122 : 794;

  let elementToRender: HTMLElement;
  let cleanup = () => {};

  if (typeof source === "string") {
    // 1. Create an isolated rendering container attached to document.body
    const container = document.createElement("div");
    container.id = `jspdf-render-container-${Date.now()}`;
    container.className = "bq-pdf-render-root";
    container.style.position = "fixed";
    container.style.top = "0";
    container.style.left = "0";
    container.style.width = `${windowWidth}px`;
    container.style.boxSizing = "border-box";
    container.style.backgroundColor = "#ffffff";
    container.style.color = "#1e293b";
    container.style.zIndex = "-99999";
    container.style.pointerEvents = "none";
    container.style.overflow = "visible";
    container.style.opacity = "1";
    container.style.visibility = "visible";

    // 2. Parse the HTML document
    const parser = new DOMParser();
    const parsedDoc = parser.parseFromString(source, "text/html");

    // 3. Extract and adapt all <style> blocks so body/html rules target .bq-pdf-render-root
    const rawStyles = Array.from(parsedDoc.querySelectorAll("style"))
      .map((s) => s.innerHTML)
      .join("\n");

    const scopedStyles =
      rawStyles
        .replace(/\bbody\s*\{/gi, ".bq-pdf-render-root {")
        .replace(/\bhtml\s*\{/gi, ".bq-pdf-render-root {") +
      `\n.bq-pdf-render-root .preview-workspace { padding: 0 !important; gap: 0 !important; background: transparent !important; }\n` +
      `.bq-pdf-render-root .page-break-badge { display: none !important; }\n`;

    const styleEl = document.createElement("style");
    styleEl.innerHTML = scopedStyles;
    container.appendChild(styleEl);

    // Copy any class names or inline styles from parsedDoc.body
    if (parsedDoc.body.className) {
      container.className += ` ${parsedDoc.body.className}`;
    }

    // 4. Wrap body innerHTML inside content wrapper
    const contentWrapper = document.createElement("div");
    contentWrapper.style.width = "100%";
    contentWrapper.style.boxSizing = "border-box";
    contentWrapper.innerHTML = parsedDoc.body.innerHTML;
    container.appendChild(contentWrapper);

    document.body.appendChild(container);

    // 5. Wait for all images inside container to finish loading
    const images = Array.from(container.querySelectorAll("img"));
    if (images.length > 0) {
      await Promise.all(
        images.map((img) => {
          if (img.complete && img.naturalHeight !== 0) return Promise.resolve();
          return new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
        })
      );
    }

    // 6. Wait for fonts if document.fonts is available
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font load errors
      }
    }

    // 7. Allow browser layout to complete
    await new Promise((resolve) => setTimeout(resolve, 200));

    elementToRender = container;
    cleanup = () => {
      if (document.body.contains(container)) {
        container.remove();
      }
    };
  } else {
    elementToRender = source;
  }

  try {
    const pdf = new jsPDF({
      orientation,
      unit: "pt",
      format: options.format || "a4",
      compress: true,
    });

    const pdfPageWidth = pdf.internal.pageSize.getWidth();
    const pdfPageHeight = pdf.internal.pageSize.getHeight();

    // 1. Check if the document has discrete, print-layout pages (.print-page)
    const printPages = Array.from(elementToRender.querySelectorAll<HTMLElement>(".print-page"));

    if (printPages.length > 0) {
      // High-fidelity page-by-page rendering: each .print-page maps 1:1 to a PDF page
      for (let i = 0; i < printPages.length; i++) {
        const pageEl = printPages[i];

        const pageCanvas = await html2canvas(pageEl, {
          scale: 2, // 192 DPI for crisp text, sharp borders, high-res logos
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          logging: false,
          width: pageEl.offsetWidth || windowWidth,
          height: pageEl.offsetHeight || (isLandscape ? 794 : 1123),
          scrollX: 0,
          scrollY: 0,
          onclone: (_clonedDoc, clonedEl) => {
            // Strip drop-shadow and outer outlines in the exported PDF
            clonedEl.style.boxShadow = "none";
            clonedEl.style.border = "none";
            clonedEl.style.borderRadius = "0";
            clonedEl.style.margin = "0";
          },
        });

        const pageImgData = pageCanvas.toDataURL("image/jpeg", 0.98);

        if (i > 0) {
          pdf.addPage([pdfPageWidth, pdfPageHeight], orientation);
        }

        pdf.addImage(
          pageImgData,
          "JPEG",
          0,
          0,
          pdfPageWidth,
          pdfPageHeight,
          undefined,
          "FAST"
        );

        // Free memory immediately
        pageCanvas.width = 0;
        pageCanvas.height = 0;
      }

      pdf.save(filename);
      return pdf;
    }

    // 2. Fallback: Continuous canvas capture with smart break slicing
    const canvas = await html2canvas(elementToRender, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth,
      width: windowWidth,
      scrollX: 0,
      scrollY: 0,
    });

    // Height of one full PDF page in canvas coordinates
    const maxCanvasPageHeight = Math.floor(canvas.width * (pdfPageHeight / pdfPageWidth));

    if (canvas.height <= 0 || maxCanvasPageHeight <= 0) {
      throw new Error("Rendered canvas has invalid dimensions.");
    }

    // Identify candidate page-break positions to avoid cutting table rows or cards
    const containerRect = elementToRender.getBoundingClientRect();
    const scaleFactor = canvas.width / (elementToRender.offsetWidth || windowWidth);

    const breakElements = Array.from(
      elementToRender.querySelectorAll(
        "tr, .question-card, .question-item, .overview-grid, .doc-header, .page-break-avoid"
      )
    );

    const itemBottoms: number[] = [];
    for (const el of breakElements) {
      const rect = el.getBoundingClientRect();
      const bottomInCanvas = (rect.bottom - containerRect.top) * scaleFactor;
      if (bottomInCanvas > 0) {
        itemBottoms.push(bottomInCanvas);
      }
    }
    itemBottoms.sort((a, b) => a - b);

    let currentY = 0;
    let pageIndex = 0;

    while (currentY < canvas.height) {
      let targetY = currentY + maxCanvasPageHeight;

      if (targetY >= canvas.height) {
        targetY = canvas.height;
      } else {
        // Find natural element boundary within bottom 25% of the page
        const minAcceptableBreak = currentY + maxCanvasPageHeight * 0.75;
        let bestBreak = -1;

        for (let j = itemBottoms.length - 1; j >= 0; j--) {
          const b = itemBottoms[j];
          if (b <= targetY && b >= minAcceptableBreak) {
            bestBreak = b;
            break;
          }
        }

        if (bestBreak > 0) {
          targetY = Math.floor(bestBreak);
        }
      }

      const sliceHeight = targetY - currentY;
      if (sliceHeight <= 0) {
        break;
      }

      // Create a page canvas for the slice
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;

      const pageCtx = pageCanvas.getContext("2d");
      if (pageCtx) {
        pageCtx.fillStyle = "#ffffff";
        pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        pageCtx.drawImage(
          canvas,
          0,
          currentY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        );
      }

      const pageImgData = pageCanvas.toDataURL("image/jpeg", 0.96);

      if (pageIndex > 0) {
        pdf.addPage([pdfPageWidth, pdfPageHeight], orientation);
      }

      const renderedPdfHeight = (sliceHeight / canvas.width) * pdfPageWidth;
      pdf.addImage(pageImgData, "JPEG", 0, 0, pdfPageWidth, renderedPdfHeight, undefined, "FAST");

      // Free page canvas memory
      pageCanvas.width = 0;
      pageCanvas.height = 0;

      currentY = targetY;
      pageIndex++;
    }

    pdf.save(filename);
    return pdf;
  } finally {
    cleanup();
  }
}

export default exportHtmlWithJsPdf;

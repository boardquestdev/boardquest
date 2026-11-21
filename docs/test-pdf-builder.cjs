const fs = require('fs');

class SimplePdf {
  constructor() {
    this.pages = [];
    this.objects = [];
  }

  addPage() {
    const page = {
      commands: [],
      add(cmd) {
        this.commands.push(cmd);
      }
    };
    this.pages.push(page);
    return page;
  }

  build() {
    const numPages = this.pages.length;
    // Object IDs:
    // 1: Catalog
    // 2: Pages tree
    // 3 .. 3 + numPages - 1: Page objects
    // 3 + numPages .. 3 + 2*numPages - 1: Content streams
    // Font objects: F1 (Helvetica), F2 (Helvetica-Bold), F3 (Helvetica-Oblique)

    const catalogObjId = 1;
    const pagesObjId = 2;
    const firstPageObjId = 3;
    const firstContentObjId = firstPageObjId + numPages;
    const f1ObjId = firstContentObjId + numPages;
    const f2ObjId = f1ObjId + 1;
    const f3ObjId = f2ObjId + 1;

    const pageKids = [];
    for (let i = 0; i < numPages; i++) {
      pageKids.push(`${firstPageObjId + i} 0 R`);
    }

    const objs = [];
    objs[catalogObjId] = `<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`;
    objs[pagesObjId] = `<< /Type /Pages /Kids [${pageKids.join(' ')}] /Count ${numPages} >>`;

    for (let i = 0; i < numPages; i++) {
      const pageId = firstPageObjId + i;
      const contentId = firstContentObjId + i;
      objs[pageId] = `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 595.28 841.89] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${f1ObjId} 0 R /F2 ${f2ObjId} 0 R /F3 ${f3ObjId} 0 R >> >> >>`;
      
      const streamText = this.pages[i].commands.join('\n');
      const streamBuf = Buffer.from(streamText, 'utf-8');
      objs[contentId] = `<< /Length ${streamBuf.length} >>\nstream\n${streamText}\nendstream`;
    }

    objs[f1ObjId] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`;
    objs[f2ObjId] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`;
    objs[f3ObjId] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>`;

    let body = '%PDF-1.4\n';
    const xref = ['0000000000 65535 f '];
    let offset = Buffer.byteLength(body, 'utf-8');

    for (let i = 1; i < objs.length; i++) {
      xref.push(String(offset).padStart(10, '0') + ' 00000 n ');
      const str = `${i} 0 obj\n${objs[i]}\nendobj\n`;
      body += str;
      offset = Buffer.byteLength(body, 'utf-8');
    }

    const startxref = offset;
    let pdf = body + `xref\n0 ${xref.length}\n` + xref.join('\n') + '\n';
    pdf += `trailer\n<< /Size ${xref.length} /Root ${catalogObjId} 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;
    return Buffer.from(pdf, 'binary');
  }
}

// Test writing
const doc = new SimplePdf();
const p1 = doc.addPage();
p1.add('BT /F2 18 Tf 50 780 Td (BoardQuest Cost Analysis) Tj ET');
const out = doc.build();
fs.writeFileSync('D:/code/capstone/docs/test-output.pdf', out);
console.log('Success! Output bytes:', out.length);

import type { AxiosInstance } from "axios";
import { showFeedback } from "@/components/modal";
import type { Question } from "@/types/question";
import swuLogoDefault from "@/assets/swu-logo.png";
import medtechLogoDefault from "@/assets/medtech_logo.jpg";
import { exportHtmlWithJsPdf } from "@/services/pdf/jspdfService";

type PDFMode = "comprehensive" | "exam_only" | "exam_with_key";

export interface GenerateQuestionsPdfOptions {
  title?: string;
  subtitle?: string;
  institutionName?: string;
  questions: Question[];
  includeAnswerKey?: boolean;
  includeExplanations?: boolean;
  includeMetadata?: boolean;
  mode?: PDFMode;
  categoryName?: string;
  generatedBy?: string;
  selectedTypes?: string[];
  swuLogoUrl?: string;
  medtechLogoUrl?: string;
}

export interface ExportApprovedQuestionsParams {
  axiosPrivate: AxiosInstance;
  category?: string;
  categoryName?: string;
  difficulty?: string;
  type?: string;
  types?: string[];
  search?: string;
  includeAnswerKey?: boolean;
  includeExplanations?: boolean;
  includeMetadata?: boolean;
  mode?: PDFMode;
  title?: string;
  generatedBy?: string;
  onProgress?: (message: string) => void;
}

/**
 * Standardize and normalize question types to one of the 3 canonical forms:
 * MCQ, TRUE_FALSE, or SHORT_ANSWER
 */
export function normalizeQuestionType(
  type?: string | null
): "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER" {
  if (!type) return "MCQ";
  const upper = String(type).toUpperCase().trim();
  if (
    upper === "TRUE_FALSE" ||
    upper === "TF" ||
    upper === "TRUE_OR_FALSE" ||
    upper.includes("TRUE") ||
    upper.includes("FALSE")
  ) {
    return "TRUE_FALSE";
  }
  if (
    upper === "SHORT_ANSWER" ||
    upper === "SHORT" ||
    upper === "IDENTIFICATION" ||
    upper.includes("SHORT") ||
    upper.includes("IDENT")
  ) {
    return "SHORT_ANSWER";
  }
  return "MCQ";
}

/**
 * Short label for compact badges and tables
 */
export function getQuestionTypeShortLabel(type?: string | null): string {
  const norm = normalizeQuestionType(type);
  switch (norm) {
    case "MCQ":
      return "MCQ";
    case "TRUE_FALSE":
      return "True / False";
    case "SHORT_ANSWER":
      return "Short Ans";
  }
}

/**
 * Full descriptive label for headings and options
 */
export function getQuestionTypeFullLabel(type?: string | null): string {
  const norm = normalizeQuestionType(type);
  switch (norm) {
    case "MCQ":
      return "Multiple Choice";
    case "TRUE_FALSE":
      return "True or False";
    case "SHORT_ANSWER":
      return "Short Answer / Identification";
  }
}

/**
 * Helper to escape HTML characters in strings for safe rendering in print HTML
 */
function escapeHtml(str?: string | null): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Format choice label into letter prefix (A, B, C, D...)
 */
function getChoicePrefix(index: number): string {
  return String.fromCharCode(65 + index);
}

/**
 * Resolve asset URL to absolute URL if needed so it works seamlessly inside print iframes
 */
function resolveAssetUrl(url?: string): string {
  if (!url) return "";
  if (typeof window !== "undefined" && url.startsWith("/")) {
    return `${window.location.origin}${url}`;
  }
  return url;
}

/**
 * Estimate height of a question card in pixels for page budgeting
 */
function estimateQuestionHeight(
  q: Question,
  showInlineAnswers: boolean,
  includeExplanations: boolean
): number {
  let h = 110;
  const stem = q.question || q.text || "";
  if (stem.length > 150) h += 30;
  if (q.imageUrl) h += 110;
  if (showInlineAnswers && includeExplanations && q.feedback) h += 45;
  return h;
}

/**
 * Render a single question card HTML
 */
function renderQuestionCard(
  q: Question,
  itemNumber: number,
  showInlineAnswers: boolean,
  includeMetadata: boolean,
  isMultiSubject: boolean,
  includeExplanations: boolean
): string {
  const normType = normalizeQuestionType(q.type);
  const questionText = q.question || q.text || "Untitled Question";
  const subjectName = q.subject?.name || q.category?.name || "General Subject";
  const topicName = q.topic || "Core Concept";
  const diff = (q.difficulty || "MEDIUM").toUpperCase();
  const diffClass =
    diff === "EASY"
      ? "diff-easy"
      : diff === "HARD"
      ? "diff-hard"
      : "diff-medium";
  const cog = q.cognitiveLevel ? String(q.cognitiveLevel).toUpperCase() : null;
  const rawChoices = q.choices || [];
  const choiceImages = q.choiceImages || [];
  const correctAnswer = (q.correctAnswer || "").trim();
  const feedback = q.feedback || "";

  const typeClass =
    normType === "MCQ"
      ? "type-mcq"
      : normType === "TRUE_FALSE"
      ? "type-tf"
      : "type-sa";

  return `
    <div class="question-card ${showInlineAnswers ? "with-answer" : ""}" id="item-${itemNumber}">
      <div class="question-topbar">
        <div class="question-num">
          <span>Item ${itemNumber}.</span>
        </div>
        <div class="question-tags">
          ${
            includeMetadata
              ? `<span class="type-pill ${typeClass}">${getQuestionTypeShortLabel(normType)}</span>`
              : ""
          }
          ${
            includeMetadata && q.isCaseStudy
              ? `<span class="cog-pill" style="background:#fef3c7; color:#92400e; border:1px solid #fcd34d; font-weight:700;">CASE STUDY</span>`
              : ""
          }
          ${
            includeMetadata && isMultiSubject
              ? `<span class="sub-pill">${escapeHtml(subjectName)}</span>`
              : ""
          }
          ${
            includeMetadata && topicName
              ? `<span class="cog-pill">${escapeHtml(topicName)}</span>`
              : ""
          }
          ${
            includeMetadata
              ? `<span class="diff-pill ${diffClass}">${escapeHtml(diff)}</span>`
              : ""
          }
          ${
            includeMetadata && cog
              ? `<span class="cog-pill">${escapeHtml(cog)}</span>`
              : ""
          }
        </div>
      </div>

      <div class="question-stem">
        ${escapeHtml(questionText).replace(/\n/g, "<br>")}
      </div>

      ${
        q.imageUrl
          ? `<img src="${escapeHtml(q.imageUrl)}" alt="Question Diagram" class="question-image" />`
          : ""
      }

      <!-- Answer / Choices Area -->
      ${
        normType === "SHORT_ANSWER"
          ? `
        <!-- Short Answer: Write-in line or Faculty solution -->
        ${
          showInlineAnswers
            ? `
          <div class="short-answer-solution-box">
            <span class="solution-badge">&#10003; Correct Answer / Key</span>
            <span class="solution-value">${escapeHtml(correctAnswer || "—")}</span>
          </div>
        `
            : `
          <div class="short-answer-line-box">
            <span class="short-answer-label">Answer:</span>
            <span class="short-answer-underline"></span>
          </div>
        `
        }
      `
          : normType === "TRUE_FALSE"
          ? `
        <!-- True / False Options -->
        <div class="choices-grid">
          ${(rawChoices.length >= 2 ? rawChoices : ["True", "False"])
            .map((choice, cIdx) => {
              const prefix = getChoicePrefix(cIdx);
              const cLower = choice.trim().toLowerCase();
              const ansLower = correctAnswer.toLowerCase();
              const isAnsTrue = ansLower === "true" || ansLower === "t" || ansLower === "a";
              const isAnsFalse = ansLower === "false" || ansLower === "f" || ansLower === "b";

              const isCorrect =
                showInlineAnswers &&
                ((cLower === "true" && isAnsTrue) ||
                  (cLower === "false" && isAnsFalse) ||
                  cLower === ansLower ||
                  prefix.toLowerCase() === ansLower);

              return `
              <div class="choice-row ${isCorrect ? "is-correct" : ""}">
                <span class="choice-prefix">${prefix}.</span>
                <div class="choice-text">
                  ${escapeHtml(choice)}
                  ${isCorrect ? `<span class="correct-indicator">&#10003; Correct Answer</span>` : ""}
                </div>
              </div>
            `;
            })
            .join("")}
        </div>
      `
          : rawChoices.length > 0
          ? `
        <!-- MCQ Choices -->
        <div class="choices-grid">
          ${rawChoices
            .map((choice, cIdx) => {
              const prefix = getChoicePrefix(cIdx);
              const isCorrect =
                showInlineAnswers &&
                (choice.trim().toLowerCase() === correctAnswer.toLowerCase() ||
                  correctAnswer.toLowerCase() === prefix.toLowerCase() ||
                  correctAnswer.toLowerCase().startsWith(prefix.toLowerCase() + "."));

              return `
              <div class="choice-row ${isCorrect ? "is-correct" : ""}">
                <span class="choice-prefix">${prefix}.</span>
                <div class="choice-text">
                  ${escapeHtml(choice)}
                  ${isCorrect ? `<span class="correct-indicator">&#10003; Correct Answer</span>` : ""}
                  ${
                    choiceImages[cIdx]
                      ? `<img src="${escapeHtml(choiceImages[cIdx])}" alt="Choice image ${prefix}" class="choice-image" />`
                      : ""
                  }
                </div>
              </div>
            `;
            })
            .join("")}
        </div>
      `
          : ""
      }

      <!-- Explanations & Rationale (if applicable) -->
      ${
        showInlineAnswers && includeExplanations && feedback
          ? `
        <div class="explanation-box">
          <div class="explanation-title">&#9432; Rationale / Educational Note</div>
          <div>${escapeHtml(feedback).replace(/\n/g, "<br>")}</div>
        </div>
      `
          : ""
      }
    </div>
  `;
}

/**
 * Generate a beautifully styled, print-ready HTML document for the questions.
 * Implements a true Print Layout Preview in standard A4 Portrait with distinct sheets,
 * page outlines, breaks, and exact 1-inch margins on all sides.
 */
export function generateQuestionsPdfHtml(options: GenerateQuestionsPdfOptions): string {
  const {
    title = "BoardQuest Question Bank - Approved Questions",
    subtitle = "Official Repository of Quality-Assured Board Review Examination Items",
    institutionName = "BoardQuest Evaluation & Review System",
    questions = [],
    includeAnswerKey = true,
    includeExplanations = true,
    includeMetadata = true,
    mode = "comprehensive",
    categoryName = "All Subjects",
    generatedBy = "System Administrator",
    swuLogoUrl,
    medtechLogoUrl,
  } = options;

  const swuLogo = resolveAssetUrl(swuLogoUrl || swuLogoDefault);
  const medtechLogo = resolveAssetUrl(medtechLogoUrl || medtechLogoDefault);

  const totalCount = questions.length;
  const generatedAt = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  // Calculate difficulty distribution
  const difficultyCounts = questions.reduce(
    (acc, q) => {
      const diff = (q.difficulty || "MEDIUM").toUpperCase();
      if (diff === "EASY") acc.easy++;
      else if (diff === "HARD") acc.hard++;
      else acc.medium++;
      return acc;
    },
    { easy: 0, medium: 0, hard: 0 }
  );

  // Calculate question type distribution
  const typeCounts = questions.reduce(
    (acc, q) => {
      const norm = normalizeQuestionType(q.type);
      if (norm === "MCQ") acc.mcq++;
      else if (norm === "TRUE_FALSE") acc.tf++;
      else if (norm === "SHORT_ANSWER") acc.sa++;
      return acc;
    },
    { mcq: 0, tf: 0, sa: 0 }
  );

  // Group questions by subject if multiple subjects exist
  const subjectDistribution = questions.reduce<Record<string, number>>((acc, q) => {
    const subName = q.subject?.name || q.category?.name || "General Subject";
    acc[subName] = (acc[subName] || 0) + 1;
    return acc;
  }, {});

  const subjectList = Object.keys(subjectDistribution);
  const isMultiSubject = subjectList.length > 1;

  // Determine whether to show inline answers
  const showInlineAnswers = mode === "comprehensive" && includeAnswerKey;
  const showSeparateAnswerKey = mode === "exam_with_key" && includeAnswerKey;

  // Partition questions into discrete pages for standard A4 Portrait (794px x 1123px)
  const pagesData: { questions: Question[]; pageNum: number; startIndex: number }[] = [];
  if (questions.length === 0) {
    pagesData.push({ questions: [], pageNum: 1, startIndex: 0 });
  } else {
    let currentPageQuestions: Question[] = [];
    let currentHeight = 0;
    let pageNum = 1;
    let pageStartIndex = 0;

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const qHeight = estimateQuestionHeight(q, showInlineAnswers, includeExplanations);
      const budget = pageNum === 1 ? 660 : 820;

      if (currentPageQuestions.length > 0 && currentHeight + qHeight > budget) {
        pagesData.push({
          questions: currentPageQuestions,
          pageNum,
          startIndex: pageStartIndex,
        });
        currentPageQuestions = [q];
        currentHeight = qHeight;
        pageNum++;
        pageStartIndex = i;
      } else {
        currentPageQuestions.push(q);
        currentHeight += qHeight;
      }
    }

    if (currentPageQuestions.length > 0) {
      pagesData.push({
        questions: currentPageQuestions,
        pageNum,
        startIndex: pageStartIndex,
      });
    }
  }

  const questionPagesCount = pagesData.length;
  const totalPages = showSeparateAnswerKey ? questionPagesCount + 1 : questionPagesCount;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 1in;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    html, body {
      margin: 0;
      padding: 0;
      background-color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1e293b;
      -webkit-font-smoothing: antialiased;
    }

    /* ── Print Layout Preview Workspace ── */
    .preview-workspace {
      padding: 32px 16px 48px 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 32px;
      box-sizing: border-box;
      min-height: 100vh;
    }

    .page-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    /* Page Break Indicator Label */
    .page-break-badge {
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 3px 12px;
      background: #e2e8f0;
      border: 1px solid #cbd5e1;
      border-radius: 9999px;
      user-select: none;
      letter-spacing: 0.03em;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }

    /* ── Single A4 Page Sheet with Outlines & Exact 1-Inch Margins ── */
    .print-page {
      width: 794px;
      height: 1123px;
      max-height: 1123px;
      background: #ffffff;
      box-sizing: border-box;
      padding: 1in; /* Exactly 1 inch margin: top, bottom, left, right */
      position: relative;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.06), 0 0 0 1px #cbd5e1;
      border-radius: 2px;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
    }

    /* Content Area inside 1-inch margins */
    .page-content-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      height: 100%;
      position: relative;
    }

    /* ── Document Header (Page 1) ── */
    .doc-header {
      border-bottom: 2px solid #a70202;
      padding-bottom: 8px;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .header-logo-container {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .header-logo {
      height: 40px;
      width: auto;
      max-width: 50px;
      object-fit: contain;
      display: block;
    }

    .header-logo-swu {
      border-radius: 4px;
    }

    .header-logo-medtech {
      border-radius: 6px;
      background: #ffffff;
      padding: 1px;
    }

    .brand-block {
      flex: 1;
      min-width: 0;
    }

    .institution-tag {
      font-size: 7pt;
      font-weight: 700;
      color: #a70202;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 1px;
    }

    .doc-title {
      font-size: 13pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 1px 0;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }

    .doc-subtitle {
      font-size: 7pt;
      color: #475569;
      margin: 0;
      line-height: 1.25;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .header-badge-box {
      text-align: right;
      font-size: 7pt;
      color: #64748b;
      min-width: 120px;
    }

    .status-badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 9999px;
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      background: #dcfce7;
      color: #15803d;
      border: 1px solid #86efac;
      margin-bottom: 2px;
    }

    /* ── Overview Information Grid ── */
    .overview-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 6px 10px;
      margin-bottom: 8px;
      flex-shrink: 0;
    }

    .overview-item {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }

    .overview-label {
      font-size: 6pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #64748b;
      letter-spacing: 0.03em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .overview-val {
      font-size: 8.5pt;
      font-weight: 800;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ── Running Header (Subsequent Pages) ── */
    .page-running-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.5px solid #a70202;
      padding-bottom: 5px;
      margin-bottom: 8px;
      font-size: 7pt;
      color: #64748b;
      flex-shrink: 0;
    }

    .running-title {
      font-weight: 700;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .running-meta {
      font-weight: 500;
      color: #64748b;
    }

    /* ── Question Type & Difficulty Pills ── */
    .type-pill {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }

    .type-mcq { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
    .type-tf { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .type-sa { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }

    .diff-pill {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 6pt;
      font-weight: 700;
      text-transform: uppercase;
    }

    .diff-easy { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
    .diff-medium { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .diff-hard { background: #ffe4e6; color: #be123c; border: 1px solid #fecdd3; }

    .cog-pill {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 6pt;
      font-weight: 700;
      background: #f1f5f9;
      color: #475569;
      border: 1px solid #cbd5e1;
    }

    .sub-pill {
      display: inline-block;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 6pt;
      font-weight: 600;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }

    /* ── Questions List ── */
    .questions-list {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-height: 0;
      overflow: hidden;
    }

    .question-card {
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 7px 9px;
      background: #ffffff;
      break-inside: avoid;
      position: relative;
    }

    .question-card.with-answer {
      border-left: 3px solid #a70202;
    }

    .question-topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
      padding-bottom: 4px;
      border-bottom: 1px dashed #e2e8f0;
      gap: 6px;
    }

    .question-num {
      font-size: 8pt;
      font-weight: 800;
      color: #0f172a;
    }

    .question-tags {
      display: flex;
      align-items: center;
      gap: 3px;
      flex-wrap: wrap;
    }

    .question-stem {
      font-size: 8pt;
      font-weight: 500;
      color: #1e293b;
      margin-bottom: 6px;
      line-height: 1.4;
    }

    .question-image {
      margin: 4px 0 8px 0;
      max-width: 100%;
      max-height: 160px;
      object-fit: contain;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      display: block;
    }

    /* ── Choices List ── */
    .choices-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3px;
      margin-top: 4px;
    }

    .choice-row {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 3px 6px;
      border-radius: 4px;
      border: 1px solid transparent;
      font-size: 7.5pt;
      line-height: 1.35;
    }

    .choice-prefix {
      font-weight: 700;
      color: #475569;
      min-width: 14px;
      flex-shrink: 0;
    }

    .choice-text {
      flex: 1;
      color: #1e293b;
    }

    .choice-row.is-correct {
      background: #f0fdf4;
      border-color: #86efac;
      color: #15803d;
      font-weight: 600;
    }

    .choice-row.is-correct .choice-prefix {
      color: #16a34a;
    }

    .correct-indicator {
      margin-left: 5px;
      font-size: 6.5pt;
      font-weight: 700;
      padding: 1px 4px;
      background: #dcfce7;
      color: #15803d;
      border-radius: 3px;
    }

    .choice-image {
      margin-top: 3px;
      max-width: 160px;
      max-height: 70px;
      object-fit: contain;
      display: block;
      border-radius: 3px;
      border: 1px solid #cbd5e1;
    }

    .short-answer-line-box {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 5px;
      font-size: 7.5pt;
    }

    .short-answer-underline {
      flex: 1;
      border-bottom: 1.5px solid #94a3b8;
      height: 14px;
    }

    .short-answer-solution-box {
      margin-top: 5px;
      padding: 4px 6px;
      background: #f0fdf4;
      border: 1px solid #86efac;
      border-radius: 4px;
      font-size: 7.5pt;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .solution-badge {
      font-weight: 700;
      color: #15803d;
      text-transform: uppercase;
      font-size: 6.5pt;
    }

    .solution-value {
      font-weight: 700;
      color: #0f172a;
    }

    .explanation-box {
      margin-top: 5px;
      padding: 4px 6px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 4px;
      font-size: 7pt;
      color: #92400e;
      line-height: 1.35;
    }

    .explanation-title {
      font-weight: 700;
      text-transform: uppercase;
      font-size: 6pt;
      letter-spacing: 0.03em;
      margin-bottom: 2px;
      color: #b45309;
    }

    /* ── Answer Key Section ── */
    .answer-key-section {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }

    .answer-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 4px;
      margin-bottom: 8px;
    }

    .answer-cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 3px 6px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      font-size: 7pt;
    }

    .answer-cell-num {
      font-weight: 700;
      color: #64748b;
    }

    .answer-cell-ans {
      font-weight: 800;
      color: #0f172a;
    }

    /* ── Page Footer (Every Page) ── */
    .page-footer {
      margin-top: auto;
      padding-top: 5px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 6.5pt;
      color: #94a3b8;
      flex-shrink: 0;
    }

    .page-num {
      font-weight: 700;
      color: #64748b;
    }

    /* ── Print Media Optimization ── */
    @media print {
      @page {
        size: A4 portrait;
        margin: 1in;
      }
      html, body {
        background: transparent !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .preview-workspace {
        padding: 0 !important;
        gap: 0 !important;
        display: block !important;
      }
      .page-wrapper {
        gap: 0 !important;
        display: block !important;
      }
      .page-break-badge {
        display: none !important;
      }
      .print-page {
        width: 100% !important;
        height: auto !important;
        min-height: auto !important;
        max-height: none !important;
        padding: 0 !important;
        box-shadow: none !important;
        border: none !important;
        border-radius: 0 !important;
        page-break-after: always !important;
        break-after: page !important;
      }
      .print-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }
    }
  </style>
</head>
<body>

  <div class="preview-workspace">
    ${pagesData
      .map((p, pageIdx) => {
        const isFirstPage = pageIdx === 0;

        return `
          <div class="page-wrapper">
            <div class="page-break-badge">
              <span>Page ${p.pageNum} of ${totalPages}</span>
            </div>
            <div class="print-page" data-page="${p.pageNum}">
              <div class="page-content-area">

                ${
                  isFirstPage
                    ? `
                  <!-- Document Header (Page 1 Only) -->
                  <div class="doc-header">
                    <div class="header-logo-container">
                      <img
                        src="${escapeHtml(medtechLogo)}"
                        alt="Medical Technology Department"
                        class="header-logo header-logo-medtech"
                      />
                    </div>

                    <div class="brand-block">
                      <div class="institution-tag">${escapeHtml(institutionName)}</div>
                      <h1 class="doc-title">${escapeHtml(title)}</h1>
                      <p class="doc-subtitle">${escapeHtml(subtitle)} &bull; ${escapeHtml(categoryName)}</p>
                    </div>

                    <div class="header-right">
                      <div class="header-badge-box">
                        <div class="status-badge">&bull; APPROVED BANK</div>
                        <div><strong>Total:</strong> ${totalCount} Items</div>
                        <div><strong>Generated:</strong> ${escapeHtml(generatedAt)}</div>
                      </div>
                      <div class="header-logo-container">
                        <img
                          src="${escapeHtml(swuLogo)}"
                          alt="Southwestern University PHINMA"
                          class="header-logo header-logo-swu"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Summary Statistics Bar (Page 1 Only) -->
                  <div class="overview-grid">
                    <div class="overview-item">
                      <span class="overview-label">Subject Scope</span>
                      <span class="overview-val">${escapeHtml(categoryName)}</span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">Total Questions</span>
                      <span class="overview-val">${totalCount} Approved</span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">Question Types</span>
                      <span class="overview-val" style="display: flex; gap: 3px; flex-wrap: wrap;">
                        ${typeCounts.mcq > 0 ? `<span class="type-pill type-mcq">MCQ: ${typeCounts.mcq}</span>` : ""}
                        ${typeCounts.tf > 0 ? `<span class="type-pill type-tf">T/F: ${typeCounts.tf}</span>` : ""}
                        ${typeCounts.sa > 0 ? `<span class="type-pill type-sa">SA: ${typeCounts.sa}</span>` : ""}
                      </span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">Difficulty Mix</span>
                      <span class="overview-val">
                        <span class="diff-pill diff-easy">${difficultyCounts.easy}E</span>
                        <span class="diff-pill diff-medium">${difficultyCounts.medium}M</span>
                        <span class="diff-pill diff-hard">${difficultyCounts.hard}H</span>
                      </span>
                    </div>
                  </div>
                `
                    : `
                  <!-- Running Header for Subsequent Pages -->
                  <div class="page-running-header">
                    <div class="running-title">
                      ${escapeHtml(title)} &bull; ${escapeHtml(categoryName)}
                    </div>
                    <div class="running-meta">
                      Generated: ${escapeHtml(generatedAt)} &bull; ${totalCount} Items
                    </div>
                  </div>
                `
                }

                <!-- Questions List -->
                <div class="questions-list">
                  ${
                    p.questions.length === 0
                      ? `<div style="text-align: center; padding: 24px; color: #64748b;">No questions matching active criteria.</div>`
                      : p.questions
                          .map((q, i) =>
                            renderQuestionCard(
                              q,
                              p.startIndex + i + 1,
                              showInlineAnswers,
                              includeMetadata,
                              isMultiSubject,
                              includeExplanations
                            )
                          )
                          .join("")
                  }
                </div>

                <!-- Standard Running Page Footer -->
                <div class="page-footer">
                  <div>BoardQuest Evaluation & Review System &bull; Confidential Exam Document</div>
                  <div class="page-num">Page ${p.pageNum} of ${totalPages}</div>
                </div>

              </div>
            </div>
          </div>
        `;
      })
      .join("")}

    ${
      showSeparateAnswerKey
        ? `
      <div class="page-wrapper">
        <div class="page-break-badge">
          <span>Page ${totalPages} of ${totalPages} (Answer Key)</span>
        </div>
        <div class="print-page" data-page="${totalPages}">
          <div class="page-content-area">

            <!-- Answer Key Running Header -->
            <div class="doc-header">
              <div class="brand-block">
                <div class="institution-tag">${escapeHtml(institutionName)}</div>
                <h2 style="font-size: 13pt; font-weight: 800; color: #0f172a; margin: 0 0 2px 0;">Official Answer Key & Item Directory</h2>
                <p class="doc-subtitle">Confidential faculty reference &bull; ${escapeHtml(categoryName)} &bull; ${totalCount} Items</p>
              </div>
              <div class="header-badge-box">
                <div class="status-badge">&bull; FACULTY KEY</div>
                <div><strong>Generated:</strong> ${escapeHtml(generatedAt)}</div>
              </div>
            </div>

            <!-- Quick Answer Grid -->
            <div class="answer-key-section">
              <h3 style="font-size: 8pt; font-weight: 700; text-transform: uppercase; color: #475569; margin: 8px 0 6px 0;">
                Quick Answer Directory
              </h3>
              <div class="answer-grid">
                ${questions
                  .map((q, idx) => {
                    const itemNum = idx + 1;
                    const normType = normalizeQuestionType(q.type);
                    let ansDisplay = q.correctAnswer || "—";

                    if (normType === "TRUE_FALSE") {
                      const lower = ansDisplay.toLowerCase().trim();
                      if (lower === "true" || lower === "t") ansDisplay = "TRUE";
                      else if (lower === "false" || lower === "f") ansDisplay = "FALSE";
                    } else if (normType === "MCQ" && q.choices?.length) {
                      const matchedIdx = q.choices.findIndex(
                        (c) => c.trim().toLowerCase() === ansDisplay.trim().toLowerCase()
                      );
                      if (matchedIdx !== -1) {
                        ansDisplay = `${getChoicePrefix(matchedIdx)}`;
                      }
                    } else if (normType === "SHORT_ANSWER") {
                      if (ansDisplay.length > 15) {
                        ansDisplay = ansDisplay.slice(0, 13) + "...";
                      }
                    }

                    return `
                    <div class="answer-cell">
                      <span class="answer-cell-num">#${itemNum}</span>
                      <span class="answer-cell-ans">${escapeHtml(ansDisplay)}</span>
                    </div>
                  `;
                  })
                  .join("")}
              </div>
            </div>

            <!-- Running Footer -->
            <div class="page-footer">
              <div>BoardQuest Evaluation & Review System &bull; Confidential Faculty Key</div>
              <div class="page-num">Page ${totalPages} of ${totalPages}</div>
            </div>

          </div>
        </div>
      </div>
    `
        : ""
    }
  </div>

</body>
</html>`;
}

export async function exportQuestionsWithJsPdf(
  htmlContent: string | HTMLElement,
  filename?: string
): Promise<void> {
  await exportHtmlWithJsPdf(htmlContent, {
    orientation: "portrait",
    filename: filename || `Question_Bank_${new Date().toISOString().slice(0, 10)}.pdf`,
  });
}

/**
 * Print or export the generated HTML to PDF via a hidden browser iframe.
 * Compatible with all modern browsers, triggers the standard Save as PDF print dialog.
 */
export function printQuestionsPdf(html: string): Promise<void> {
  return new Promise((resolve) => {
    // Remove any existing print iframe
    const existingIframe = document.getElementById("boardquest-questions-print-iframe");
    if (existingIframe) {
      existingIframe.remove();
    }

    const iframe = document.createElement("iframe");
    iframe.id = "boardquest-questions-print-iframe";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    iframe.style.visibility = "hidden";

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      showFeedback.error("Failed to initialize PDF print window.");
      iframe.remove();
      resolve();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    // Allow resources (fonts, images) to settle before triggering print
    iframe.onload = () => {
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.error("Print trigger error:", e);
        } finally {
          // Keep iframe momentarily so print dialog has access to DOM
          setTimeout(() => {
            iframe.remove();
            resolve();
          }, 3000);
        }
      }, 500);
    };

    // Fallback if onload doesn't trigger immediately
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        // Ignored
      }
      setTimeout(() => {
        iframe.remove();
        resolve();
      }, 3000);
    }, 1200);
  });
}

/**
 * Fetch all approved questions from the API in one go.
 * Handles category or filter narrowing if specified.
 */
export async function fetchAllApprovedQuestions(
  axiosPrivate: AxiosInstance,
  filters?: {
    category?: string;
    difficulty?: string;
    type?: string;
    types?: string[];
    search?: string;
  }
): Promise<Question[]> {
  const cleanParams: Record<string, any> = {
    status: "APPROVED",
    limit: "all",
  };

  if (filters?.category && filters.category !== "ALL") {
    cleanParams.category = filters.category;
  }
  if (filters?.difficulty && filters.difficulty !== "ALL") {
    cleanParams.difficulty = filters.difficulty;
  }
  if (filters?.type && filters.type !== "ALL") {
    cleanParams.type = filters.type;
  }
  if (filters?.search && filters.search.trim()) {
    cleanParams.search = filters.search.trim();
  }

  try {
    const res = await axiosPrivate.get("/questions/get", {
      params: cleanParams,
    });

    const rawData = res.data?.data;
    let questionsList: Question[] = [];

    if (Array.isArray(rawData)) {
      questionsList = rawData;
    } else if (Array.isArray(rawData?.questions)) {
      questionsList = rawData.questions;
    }

    // Safety fallback: if limit: 'all' was constrained by backend to 20, fetch up to export limit
    if (questionsList.length === 20 && rawData?.total && rawData.total > 20) {
      const exportLimit = Number(import.meta.env.VITE_EXPORT_FETCH_LIMIT) || 10000;
      const fallbackRes = await axiosPrivate.get("/questions/get", {
        params: {
          ...cleanParams,
          limit: exportLimit,
        },
      });
      const fallbackData = fallbackRes.data?.data;
      if (Array.isArray(fallbackData?.questions)) {
        questionsList = fallbackData.questions;
      }
    }

    // Filter by specific question types if requested
    if (filters?.types && filters.types.length > 0 && filters.types.length < 3) {
      const allowed = new Set(filters.types.map((t) => normalizeQuestionType(t)));
      questionsList = questionsList.filter((q) =>
        allowed.has(normalizeQuestionType(q.type))
      );
    }

    return questionsList;
  } catch (err: any) {
    console.error("Failed to fetch all approved questions:", err);
    throw new Error(
      err?.response?.data?.message || "Failed to retrieve approved questions from server.",
      { cause: err }
    );
  }
}

/**
 * Primary export function: Exports all approved questions to PDF in one go!
 * Fetches questions, renders formatted document, and prompts the browser's PDF save dialog.
 */
export async function exportApprovedQuestionsToPdf(
  params: ExportApprovedQuestionsParams
): Promise<{ count: number; html: string }> {
  const {
    axiosPrivate,
    category,
    categoryName = "All Subjects",
    difficulty,
    type,
    types,
    search,
    includeAnswerKey = true,
    includeExplanations = true,
    includeMetadata = true,
    mode = "comprehensive",
    title,
    generatedBy,
    onProgress,
  } = params;

  const notifyProgress = (msg: string) => {
    if (onProgress) onProgress(msg);
  };

  notifyProgress("Retrieving approved questions from repository...");

  const questions = await fetchAllApprovedQuestions(axiosPrivate, {
    category,
    difficulty,
    type,
    types,
    search,
  });

  if (!questions || questions.length === 0) {
    showFeedback.warning("No approved questions found matching the selected criteria.");
    return { count: 0, html: "" };
  }

  notifyProgress(`Compiling ${questions.length} questions into PDF document...`);

  // Generate dynamic type subtitle descriptor if filtered
  let typeDescriptor = "";
  if (types && types.length === 1) {
    typeDescriptor = ` (${getQuestionTypeFullLabel(types[0])})`;
  } else if (types && types.length < 3) {
    typeDescriptor = ` (${types.map(getQuestionTypeShortLabel).join(", ")})`;
  } else if (type && type !== "ALL") {
    typeDescriptor = ` (${getQuestionTypeFullLabel(type)})`;
  }

  const dynamicTitle =
    title ||
    (category && category !== "ALL"
      ? `${categoryName} - Approved Question Bank`
      : "BoardQuest Question Bank - Approved Questions");

  const html = generateQuestionsPdfHtml({
    title: dynamicTitle,
    subtitle: `Exported ${questions.length} verified and approved evaluation items${typeDescriptor}`,
    questions,
    categoryName,
    includeAnswerKey,
    includeExplanations,
    includeMetadata,
    mode,
    generatedBy,
    selectedTypes: types,
  });

  notifyProgress("Generating PDF document with jsPDF...");
  await exportQuestionsWithJsPdf(
    html,
    `${dynamicTitle.replace(/[^a-zA-Z0-9_-]/g, "_")}_${questions.length}_items.pdf`
  );

  showFeedback.success(
    `Export complete! Generated ${questions.length} approved questions with jsPDF.`,
    {
      description: "PDF document downloaded to your system.",
    }
  );

  return { count: questions.length, html };
}
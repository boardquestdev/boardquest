import type { AxiosInstance } from "axios";
import type { ReviewCenterCandidateItem } from "../api/useReviewCenter";
import type { ReviewCenterRepresentative } from "../types/types";
import swuLogoDefault from "@/assets/swu-logo.png";
import medtechLogoDefault from "@/assets/medtech_logo.jpg";
import { exportHtmlWithJsPdf } from "@/services/pdf/jspdfService";

export interface CandidateScoreSummary {
  overallPercentage: number | null;
  isPassing: boolean;
  totalScore: number;
  totalMaxScore: number;
  assessmentsCount: number;
}

export type ReviewCenterCandidateWithScore = ReviewCenterCandidateItem & {
  scoreSummary?: CandidateScoreSummary | null;
  gwa?: number | null;
};

export interface GenerateReviewCenterPdfOptions {
  title?: string;
  subtitle?: string;
  institutionName?: string;
  reviewCenter?: ReviewCenterRepresentative | null;
  candidates: ReviewCenterCandidateWithScore[];
  mode?: "comprehensive" | "attendance_roster" | "game_status";
  includeGameStats?: boolean;
  includeSchoolYear?: boolean;
  generatedBy?: string;
  filterLabels?: string[];
  swuLogoUrl?: string;
  medtechLogoUrl?: string;
}

/**
 * Fetch all candidates for a specific review center, enriched with assessment scores
 */
export async function fetchReviewCenterCandidates(
  axiosPrivate: AxiosInstance,
  reviewCenterId: string,
  params?: { schoolYear?: string; search?: string }
): Promise<{
  candidates: ReviewCenterCandidateWithScore[];
  schoolYears: string[];
}> {
  try {
    const [response, assessmentsRes] = await Promise.all([
      axiosPrivate.get(`/review-center/${reviewCenterId}/candidates`, { params }),
      axiosPrivate.get(`/review-center/${reviewCenterId}/assessments`).catch(() => null),
    ]);

    const resData = response.data?.data;
    let candidatesList: ReviewCenterCandidateItem[] = [];
    let schoolYears: string[] = [];

    if (resData && Array.isArray(resData.candidates)) {
      candidatesList = resData.candidates;
      schoolYears = resData.schoolYears || [];
    } else if (Array.isArray(resData)) {
      candidatesList = resData;
    }

    // Build map from assessment grade matrix rows
    const matrixRows = assessmentsRes?.data?.data?.rows || [];
    const scoreMap = new Map<string, CandidateScoreSummary>();
    for (const r of matrixRows) {
      if (r?.candidate?.id && r.summary) {
        scoreMap.set(r.candidate.id, r.summary);
      }
      if (r?.candidate?.email && r.summary) {
        scoreMap.set(r.candidate.email.toLowerCase(), r.summary);
      }
    }

    const enrichedCandidates: ReviewCenterCandidateWithScore[] = candidatesList.map((c) => {
      const summary =
        scoreMap.get(c.id) ||
        (c.email ? scoreMap.get(c.email.toLowerCase()) : null) ||
        null;
      return {
        ...c,
        scoreSummary: summary,
      };
    });

    return { candidates: enrichedCandidates, schoolYears };
  } catch (err: any) {
    console.error("Failed to fetch review center candidates for PDF export:", err);
    throw new Error(
      err?.response?.data?.message || "Failed to load candidates for PDF export.",
      { cause: err }
    );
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
 * Generate a beautifully styled, print-ready HTML document for the review center candidates roster.
 * Optimized for crisp vector PDF output via browser Print-to-PDF in A4 Landscape.
 */
/**
 * Helper to render a single candidate table row
 */
function renderCandidateRow(
  c: ReviewCenterCandidateWithScore,
  idx: number,
  mode: string,
  includeSchoolYear: boolean
): string {
  const name = c.name || "Candidate Name";
  const email = c.email || "No email";
  const schoolYear = c.schoolYear ? `S.Y. ${c.schoolYear}` : "Unassigned";
  const isPlaying = Boolean(c.studentId || c.studentDetails);
  const level = c.studentDetails?.level || 1;
  const xp = (c.studentDetails?.xp || 0).toLocaleString();
  const streak = c.studentDetails?.streak || 0;
  const verified = c.studentDetails?.verified;

  const enrolledDate = c.enrolledAt || c.createdAt;
  const formattedDate = enrolledDate
    ? new Date(enrolledDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  let gameBadge = `<span class="badge badge-game-unregistered">Not in Game</span>`;
  if (isPlaying) {
    gameBadge = `<span class="badge badge-game-active">&bull; Lv ${level} (${xp} XP)</span>`;
  }

  // Review Center Assessment Score Badge
  const summary = c.scoreSummary;
  let scoreBadge = `<span class="badge badge-untested">No Scores</span>`;
  if (summary && typeof summary.overallPercentage === "number") {
    const pct = Math.round(summary.overallPercentage * 10) / 10;
    if (summary.isPassing) {
      scoreBadge = `<span class="badge badge-score-passing">&check; ${pct}% &bull; Passing</span>`;
    } else {
      scoreBadge = `<span class="badge badge-score-failing">&excl; ${pct}% &bull; Failing</span>`;
    }
  } else if (typeof c.gwa === "number") {
    const gwa = Math.round(c.gwa * 10) / 10;
    if (gwa >= 75) {
      scoreBadge = `<span class="badge badge-score-passing">&check; ${gwa}% &bull; Passing</span>`;
    } else {
      scoreBadge = `<span class="badge badge-score-failing">&excl; ${gwa}% &bull; Failing</span>`;
    }
  }

  if (mode === "attendance_roster") {
    return `
      <tr>
        <td class="col-num">${idx + 1}</td>
        <td>
          <div class="candidate-name">${escapeHtml(name)}</div>
          <div class="candidate-email">${escapeHtml(email)}</div>
        </td>
        <td>${scoreBadge}</td>
        ${includeSchoolYear ? `<td><span class="badge badge-sy">${escapeHtml(schoolYear)}</span></td>` : ""}
        <td><span class="badge badge-enrolled">${escapeHtml(c.status || "ENROLLED")}</span></td>
        <td>${escapeHtml(formattedDate)}</td>
        <td><div class="signature-line"></div></td>
      </tr>
    `;
  }

  if (mode === "game_status") {
    return `
      <tr>
        <td class="col-num">${idx + 1}</td>
        <td>
          <div class="candidate-name">${escapeHtml(name)}</div>
          <div class="candidate-email">${escapeHtml(email)}</div>
        </td>
        <td>${scoreBadge}</td>
        ${includeSchoolYear ? `<td><span class="badge badge-sy">${escapeHtml(schoolYear)}</span></td>` : ""}
        <td>${gameBadge}</td>
        <td>${isPlaying ? `Level ${level} (${xp} XP)` : "No game activity"}</td>
        <td>${isPlaying ? `${streak} days` : "—"}</td>
        <td>${isPlaying ? (verified ? "Verified" : "Registered") : "Pending"}</td>
      </tr>
    `;
  }

  // Default comprehensive
  return `
    <tr>
      <td class="col-num">${idx + 1}</td>
      <td>
        <div class="candidate-name">${escapeHtml(name)}</div>
        <div class="candidate-email">${escapeHtml(email)}</div>
      </td>
      <td>${scoreBadge}</td>
      ${includeSchoolYear ? `<td><span class="badge badge-sy">${escapeHtml(schoolYear)}</span></td>` : ""}
      <td>${gameBadge}</td>
      <td><span class="badge badge-enrolled">${escapeHtml(c.status || "ENROLLED")}</span></td>
      <td>${escapeHtml(formattedDate)}</td>
    </tr>
  `;
}

/**
 * Generate a beautifully styled, print-ready HTML document for the review center candidates roster.
 * Implements a true Print Layout Preview in A4 Landscape with distinct sheets, page outlines,
 * breaks, and exact 1-inch margins on all sides.
 */
export function generateReviewCenterPdfHtml(
  options: GenerateReviewCenterPdfOptions
): string {
  const {
    title,
    subtitle,
    institutionName = "BoardQuest Partner Review Center Network",
    reviewCenter,
    candidates = [],
    mode = "comprehensive",
    includeGameStats = true,
    includeSchoolYear = true,
    generatedBy = "Review Center Coordinator",
    filterLabels = [],
    swuLogoUrl,
    medtechLogoUrl,
  } = options;

  const swuLogo = resolveAssetUrl(swuLogoUrl || swuLogoDefault);
  const medtechLogo = resolveAssetUrl(medtechLogoUrl || medtechLogoDefault);

  const totalCount = candidates.length;
  const companyName = reviewCenter?.companyName || "Review Center Partner";
  const location = reviewCenter?.location || "Philippines";
  const partnerCode = reviewCenter?.employeeId || "RC-PARTNER";

  const resolvedTitle =
    title || `${companyName} - Candidate Examination Roster`;
  const resolvedSubtitle =
    subtitle ||
    `Official Registry of Enrolled Candidates & BoardQuest Preparation Performance`;

  const generatedAt = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  // Calculate cohort summaries
  let registeredInGameCount = 0;
  let unregisteredCount = 0;
  let enrolledCount = 0;

  let totalScoreSum = 0;
  let scoredCandidateCount = 0;
  let passingCandidateCount = 0;
  let failingCandidateCount = 0;

  const schoolYearMap = new Map<string, number>();

  for (const c of candidates) {
    const isPlaying = Boolean(c.studentId || c.studentDetails);
    if (isPlaying) registeredInGameCount++;
    else unregisteredCount++;

    if ((c.status || "ENROLLED").toUpperCase() === "ENROLLED") {
      enrolledCount++;
    }

    const sy = (c.schoolYear || "Unassigned").trim();
    schoolYearMap.set(sy, (schoolYearMap.get(sy) || 0) + 1);

    const summary = c.scoreSummary;
    if (summary && typeof summary.overallPercentage === "number") {
      totalScoreSum += summary.overallPercentage;
      scoredCandidateCount++;
      if (summary.isPassing) passingCandidateCount++;
      else failingCandidateCount++;
    } else if (typeof c.gwa === "number") {
      totalScoreSum += c.gwa;
      scoredCandidateCount++;
      if (c.gwa >= 75) passingCandidateCount++;
      else failingCandidateCount++;
    }
  }

  const schoolYearList = Array.from(schoolYearMap.keys()).sort();
  const cohortScoreAvg =
    scoredCandidateCount > 0
      ? Math.round((totalScoreSum / scoredCandidateCount) * 10) / 10
      : null;

  const filterDescriptor =
    filterLabels.length > 0
      ? ` &bull; ${filterLabels.map(escapeHtml).join(" &bull; ")}`
      : "";

  // Split candidates into discrete pages for standard A4 Landscape (1123px x 794px)
  // Page 1 holds 14 candidates due to Header & Overview Grid
  // Subsequent pages hold 18 candidates
  const PAGE_1_CAPACITY = 14;
  const SUBSEQUENT_CAPACITY = 18;

  const pagesData: { candidates: ReviewCenterCandidateWithScore[]; pageNum: number; startIndex: number }[] = [];
  if (candidates.length === 0) {
    pagesData.push({ candidates: [], pageNum: 1, startIndex: 0 });
  } else {
    let cursor = 0;
    let pageNum = 1;

    // Page 1
    const p1Batch = candidates.slice(0, PAGE_1_CAPACITY);
    pagesData.push({ candidates: p1Batch, pageNum: 1, startIndex: 0 });
    cursor = PAGE_1_CAPACITY;
    pageNum = 2;

    // Subsequent pages
    while (cursor < candidates.length) {
      const batch = candidates.slice(cursor, cursor + SUBSEQUENT_CAPACITY);
      pagesData.push({ candidates: batch, pageNum, startIndex: cursor });
      cursor += SUBSEQUENT_CAPACITY;
      pageNum++;
    }
  }

  const totalPages = pagesData.length;

  const tableHeaderHtml = `
    <thead>
      <tr>
        <th class="col-num">#</th>
        <th>Candidate Information</th>
        <th>Review Center Score</th>
        ${includeSchoolYear ? "<th>School Year</th>" : ""}
        ${
          mode === "attendance_roster"
            ? `
          <th>Status</th>
          <th>Enrollment Date</th>
          <th>Candidate Signature / Sign-Off</th>
        `
            : mode === "game_status"
            ? `
          <th>BoardQuest Status</th>
          <th>Level & Experience</th>
          <th>Streak</th>
          <th>Account Verification</th>
        `
            : `
          <th>BoardQuest Game Status</th>
          <th>Enrollment Status</th>
          <th>Enrolled Date</th>
        `
        }
      </tr>
    </thead>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(resolvedTitle)}</title>
  <style>
    @page {
      size: A4 landscape;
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
      width: 1123px;
      height: 794px;
      max-height: 794px;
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
      font-size: 7.5pt;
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
      min-width: 125px;
    }

    .status-badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 9999px;
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
      margin-bottom: 2px;
    }

    /* ── Overview Statistics Cards (Page 1) ── */
    .overview-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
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
      letter-spacing: 0.03em;
      color: #64748b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .overview-value {
      font-size: 9.5pt;
      font-weight: 800;
      color: #0f172a;
      white-space: nowrap;
    }

    .overview-subtext {
      font-size: 6pt;
      color: #64748b;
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

    /* ── Main Candidates Table ── */
    .table-container {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }

    .roster-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.5pt;
      table-layout: fixed;
    }

    .roster-table th {
      background: #f1f5f9;
      color: #334155;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 6.5pt;
      letter-spacing: 0.03em;
      border: 1px solid #cbd5e1;
      padding: 5px 6px;
      text-align: left;
    }

    .roster-table td {
      border: 1px solid #e2e8f0;
      padding: 4px 6px;
      vertical-align: middle;
      font-size: 7pt;
    }

    .roster-table tr:nth-child(even) td {
      background: #f8fafc;
    }

    .col-num {
      width: 28px;
      text-align: center;
      font-weight: 700;
      color: #64748b;
    }

    .candidate-name {
      font-weight: 700;
      color: #0f172a;
      font-size: 7.5pt;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .candidate-email {
      font-size: 6.5pt;
      color: #64748b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ── Badges ── */
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 1.5px 5px;
      border-radius: 4px;
      font-size: 6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.02em;
      white-space: nowrap;
    }

    .badge-enrolled {
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
    }

    .badge-sy {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }

    .badge-game-active {
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fde68a;
    }

    .badge-game-unregistered {
      background: #f1f5f9;
      color: #64748b;
      border: 1px solid #cbd5e1;
    }

    .badge-score-passing {
      background: #ecfdf5;
      color: #047857;
      border: 1px solid #a7f3d0;
    }

    .badge-score-failing {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
    }

    .badge-untested {
      background: #f1f5f9;
      color: #64748b;
      border: 1px solid #cbd5e1;
    }

    .signature-line {
      border-bottom: 1.5px solid #94a3b8;
      height: 16px;
      min-width: 90px;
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
        size: A4 landscape;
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
            <div class="print-page landscape" data-page="${p.pageNum}">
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
                      <h1 class="doc-title">${escapeHtml(resolvedTitle)}</h1>
                      <p class="doc-subtitle">
                        Partner: <strong>${escapeHtml(companyName)}</strong> &bull; Location: ${escapeHtml(location)} &bull; Code: ${escapeHtml(partnerCode)}${filterDescriptor}
                      </p>
                    </div>

                    <div class="header-right">
                      <div class="header-badge-box">
                        <div class="status-badge">&bull; VERIFIED PARTNER</div>
                        <div><strong>Enrolled:</strong> ${totalCount} Candidates</div>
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

                  <!-- Summary Statistics Overview Grid (Page 1 Only) -->
                  <div class="overview-grid">
                    <div class="overview-item">
                      <span class="overview-label">Total Candidates</span>
                      <span class="overview-value">${totalCount}</span>
                      <span class="overview-subtext">Active Reviewees</span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">RC Assessment Avg</span>
                      <span class="overview-value" style="color: ${cohortScoreAvg !== null ? (cohortScoreAvg >= 75 ? "#047857" : "#b91c1c") : "#475569"};">
                        ${cohortScoreAvg !== null ? `${cohortScoreAvg}%` : "No Scores"}
                      </span>
                      <span class="overview-subtext">
                        ${scoredCandidateCount > 0 ? `${passingCandidateCount} Pass / ${failingCandidateCount} Fail` : "Awaiting Testing"}
                      </span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">BoardQuest Prep</span>
                      <span class="overview-value" style="color: #92400e;">${registeredInGameCount} Playing</span>
                      <span class="overview-subtext">${unregisteredCount} Unregistered</span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">School Years</span>
                      <span class="overview-value">${schoolYearList.length > 0 ? escapeHtml(schoolYearList.join(", ")) : "Current"}</span>
                      <span class="overview-subtext">Academic Cohorts</span>
                    </div>
                    <div class="overview-item">
                      <span class="overview-label">Enrollment Status</span>
                      <span class="overview-value" style="color: #047857;">${enrolledCount} Enrolled</span>
                      <span class="overview-subtext">Official Registry</span>
                    </div>
                  </div>
                `
                    : `
                  <!-- Running Header for Subsequent Pages -->
                  <div class="page-running-header">
                    <div class="running-title">
                      ${escapeHtml(resolvedTitle)} &bull; ${escapeHtml(companyName)}
                    </div>
                    <div class="running-meta">
                      Generated: ${escapeHtml(generatedAt)} &bull; ${totalCount} Candidates
                    </div>
                  </div>
                `
                }

                <!-- Main Candidates Table -->
                <div class="table-container">
                  <table class="roster-table">
                    ${tableHeaderHtml}
                    <tbody>
                      ${
                        p.candidates.length === 0
                          ? `<tr><td colspan="7" style="text-align: center; padding: 24px; color: #64748b;">No candidate records found matching the active filter criteria.</td></tr>`
                          : p.candidates
                              .map((c, i) =>
                                renderCandidateRow(c, p.startIndex + i, mode, includeSchoolYear)
                              )
                              .join("")
                      }
                    </tbody>
                  </table>
                </div>

                <!-- Standard Running Page Footer -->
                <div class="page-footer">
                  <div>Official Review Center Document &bull; Southwestern University PHINMA</div>
                  <div class="page-num">Page ${p.pageNum} of ${totalPages}</div>
                </div>

              </div>
            </div>
          </div>
        `;
      })
      .join("")}
  </div>

</body>
</html>`;
}

/**
 * Generate and download review center candidate roster PDF directly using jsPDF
 */
export async function exportReviewCenterWithJsPdf(
  htmlContent: string | HTMLElement,
  filename?: string
): Promise<void> {
  await exportHtmlWithJsPdf(htmlContent, {
    orientation: "landscape",
    filename: filename || `Review_Center_Candidates_${new Date().toISOString().slice(0, 10)}.pdf`,
  });
}

/**
 * Trigger print dialog using an invisible iframe
 */
export function printReviewCenterPdf(htmlContent: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const existing = document.getElementById("boardquest-reviewcenter-print-iframe");
      if (existing) {
        existing.remove();
      }

      const iframe = document.createElement("iframe");
      iframe.id = "boardquest-reviewcenter-print-iframe";
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.style.visibility = "hidden";

      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (!doc) {
        throw new Error("Unable to access print frame document.");
      }

      doc.open();
      doc.write(htmlContent);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          resolve();
        } catch (err) {
          reject(err);
        }
      }, 350);
    } catch (err) {
      reject(err);
    }
  });
}

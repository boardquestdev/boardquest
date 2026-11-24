import React, { useEffect, useMemo, useCallback } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  HelpCircle,
  RotateCcw,
} from "lucide-react";
import useAuth from "@/hooks/useAuth";
import {
  generateReviewCenterPdfHtml,
  printReviewCenterPdf,
  exportReviewCenterWithJsPdf,
} from "../services/reviewCenterPdfExportService";
import { exportReviewCenterCandidatesToExcel } from "../services/reviewCenterExcelExportService";
import { showFeedback } from "@/components/modal";
import { useReviewCenterExportStore } from "../store/reviewCenterExportStore";
import { useReviewCenterCandidatesExport } from "../api/useReviewCenterCandidatesExport";

export default function ExportReviewCenterPdfPage() {
  const { reviewCenterId } = useParams<{ reviewCenterId: string }>();
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();
  const currentUserName = (auth as any)?.data?.user?.name || "Review Center Coordinator";

  // URL parameters if opened with preset filters
  const initialSyParam = searchParams.get("sy") || "ALL";
  const initialGameStatusParam = searchParams.get("gameStatus") || "ALL";

  // Store state and controls
  const {
    mode,
    includeGameStats,
    includeSchoolYear,
    filterSchoolYear,
    setFilterSchoolYear,
    filterGameStatus,
    setFilterGameStatus,
    filterEnrollmentStatus,
    setFilterEnrollmentStatus,
    resetFilters,
    isPrinting,
    setIsPrinting,
    isExportingExcel,
    setIsExportingExcel,
  } = useReviewCenterExportStore();

  // Set initial query parameters on mount once if provided
  useEffect(() => {
    if (initialSyParam && initialSyParam !== "ALL") {
      setFilterSchoolYear(initialSyParam);
    }
    if (initialGameStatusParam && initialGameStatusParam !== "ALL") {
      setFilterGameStatus(initialGameStatusParam);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load review center details and candidate records via TanStack Query
  const { data, isLoading } = useReviewCenterCandidatesExport(reviewCenterId);
  const reviewCenter = data?.reviewCenter || null;
  const rawCandidates = useMemo(() => data?.candidates || [], [data?.candidates]);

  // Active candidates filtered in real-time
  const activeCandidates = useMemo(() => {
    return rawCandidates.filter((c) => {
      // 1. School Year filter
      if (filterSchoolYear !== "ALL") {
        const sy = (c.schoolYear || "").trim();
        if (sy !== filterSchoolYear) return false;
      }

      // 2. Game Status filter
      if (filterGameStatus !== "ALL") {
        const isPlaying = Boolean(c.studentId || c.studentDetails);
        if (filterGameStatus === "REGISTERED" && !isPlaying) return false;
        if (filterGameStatus === "UNREGISTERED" && isPlaying) return false;
      }

      // 3. Enrollment Status filter
      if (filterEnrollmentStatus !== "ALL") {
        const st = (c.status || "ENROLLED").toUpperCase();
        if (st !== filterEnrollmentStatus) return false;
      }

      return true;
    });
  }, [rawCandidates, filterSchoolYear, filterGameStatus, filterEnrollmentStatus]);

  const activeCount = activeCandidates.length;

  const hasActiveFilters =
    filterSchoolYear !== "ALL" ||
    filterGameStatus !== "ALL" ||
    filterEnrollmentStatus !== "ALL";

  const handleResetFilters = () => {
    resetFilters();
  };

  // Generated HTML for live preview and export
  const previewHtml = useMemo(() => {
    if (activeCandidates.length === 0) return "";

    const filterLabels: string[] = [];
    if (filterSchoolYear !== "ALL") {
      filterLabels.push(`S.Y. ${filterSchoolYear}`);
    }
    if (filterGameStatus !== "ALL") {
      filterLabels.push(filterGameStatus === "REGISTERED" ? "In-Game Players" : "Unregistered");
    }
    if (filterEnrollmentStatus !== "ALL") {
      filterLabels.push(`Status: ${filterEnrollmentStatus}`);
    }

    return generateReviewCenterPdfHtml({
      title: `${reviewCenter?.companyName || "Review Center"} - Candidate Roster`,
      subtitle: `Official compilation of ${activeCount} candidate records`,
      reviewCenter,
      candidates: activeCandidates,
      mode,
      includeGameStats,
      includeSchoolYear,
      generatedBy: currentUserName,
      filterLabels,
    });
  }, [
    activeCandidates,
    activeCount,
    mode,
    includeGameStats,
    includeSchoolYear,
    reviewCenter,
    currentUserName,
    filterSchoolYear,
    filterGameStatus,
    filterEnrollmentStatus,
  ]);

  const handlePrintOrSavePdf = useCallback(async () => {
    if (!previewHtml || activeCandidates.length === 0) {
      showFeedback.warning("No candidate records available to export.");
      return;
    }

    setIsPrinting(true);
    try {
      await exportReviewCenterWithJsPdf(
        previewHtml,
        `Review_Center_Candidates_${activeCandidates.length}.pdf`
      );
      showFeedback.success(
        `PDF exported successfully! Generated ${activeCandidates.length} candidate records with jsPDF.`,
        {
          description: "Your PDF file has been downloaded to your system.",
        }
      );
    } catch (err: any) {
      console.error("jsPDF export error:", err);
      showFeedback.error(err?.message || "Failed to generate PDF with jsPDF.");
    } finally {
      setIsPrinting(false);
    }
  }, [previewHtml, activeCandidates.length, setIsPrinting]);

  const handleExportToExcel = useCallback(() => {
    if (activeCount === 0 || activeCandidates.length === 0) {
      showFeedback.warning("No candidate records available to export.");
      return;
    }

    setIsExportingExcel(true);
    try {
      exportReviewCenterCandidatesToExcel(activeCandidates, {
        reviewCenter,
        includeGameStats,
        includeSchoolYear,
      });
      showFeedback.success(
        `Exported ${activeCandidates.length} candidate records to Excel (.xlsx)`,
        {
          description: "Spreadsheet file downloaded to your system.",
        }
      );
    } catch (err: any) {
      showFeedback.error(err?.message || "Failed to generate Excel spreadsheet.");
    } finally {
      setIsExportingExcel(false);
    }
  }, [activeCount, activeCandidates, reviewCenter, includeGameStats, includeSchoolYear, setIsExportingExcel]);

  // Listen to print and excel custom events triggered from the application sidebar
  useEffect(() => {
    const onPrint = () => {
      handlePrintOrSavePdf();
    };
    const onExcel = () => {
      handleExportToExcel();
    };

    window.addEventListener("boardquest:export-review-center-print-pdf", onPrint);
    window.addEventListener("boardquest:export-review-center-excel", onExcel);

    return () => {
      window.removeEventListener("boardquest:export-review-center-print-pdf", onPrint);
      window.removeEventListener("boardquest:export-review-center-excel", onExcel);
    };
  }, [handlePrintOrSavePdf, handleExportToExcel]);

  return (
    <div className="flex-1 w-full h-full flex flex-col font-sans bg-background text-foreground overflow-hidden">
      {/* Main Workspace Body: Full Width Vector Preview Canvas */}
      <div className="flex-1 w-full flex flex-col overflow-hidden bg-white">
        <main className="flex-1 w-full h-full bg-white overflow-hidden relative flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground p-8">
              <Loader2 className="size-9 animate-spin text-primary" />
              <p className="text-sm font-semibold text-foreground">
                Retrieving candidate registry...
              </p>
              <p className="text-xs text-muted-foreground">
                Compiling candidate roster, school year allocations, and BoardQuest status for vector print preview.
              </p>
            </div>
          ) : activeCount === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-muted/20">
              <div className="flex flex-col items-center justify-center gap-3 text-center max-w-md p-8 bg-card border border-border rounded-md shadow-xs">
                <HelpCircle className="size-12 text-muted-foreground/40" />
                <p className="font-semibold text-foreground text-base">
                  No matching candidates found
                </p>
                <p className="text-xs text-muted-foreground">
                  There are no candidate records matching the selected filter combination on the sidebar. Try resetting filters or choosing broader options.
                </p>
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                    className="mt-2 text-xs font-semibold cursor-pointer gap-1.5"
                  >
                    <RotateCcw size={12} />
                    <span>Clear All Filters</span>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <iframe
              id="boardquest-reviewcenter-fullpage-preview"
              srcDoc={previewHtml}
              title="Review Center Candidate Roster PDF Preview"
              className="w-full h-full border-0 bg-white block"
            />
          )}
        </main>
      </div>
    </div>
  );
}

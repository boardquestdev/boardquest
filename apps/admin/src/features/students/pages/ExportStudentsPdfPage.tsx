import React, { useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  HelpCircle,
  RotateCcw,
} from "lucide-react";
import useAuth from "@/hooks/useAuth";
import {
  generateStudentsPdfHtml,
  exportStudentsWithJsPdf,
} from "../services/studentPdfExportService";
import { exportStudentsToExcel } from "../services/studentExcelExportService";
import { showFeedback } from "@/components/modal";
import { useStudentExportStore } from "../store/studentExportStore";
import { useAllStudentsExport } from "../api/useStudent";

export default function ExportStudentsPdfPage() {
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();
  const currentUserName = (auth as any)?.data?.user?.name || "Academic Administrator";

  // URL parameters if opened with preset filters
  const initialStandingParam = searchParams.get("standing") || "ALL";
  const initialPaceParam = searchParams.get("pace") || "ALL";
  const initialEngagementParam = searchParams.get("engagement") || "ALL";

  // Document format options & filter states from shared export store
  const {
    mode,
    setMode,
    includeMetrics,
    includeContactInfo,
    filterStanding,
    setFilterStanding,
    filterPace,
    setFilterPace,
    filterEngagement,
    setFilterEngagement,
    filterGuidance,
    filterLocation,
    resetFilters,
    isPrinting,
    isExportingExcel,
    setIsPrinting,
    setIsExportingExcel,
  } = useStudentExportStore();

  // Set initial query parameters on mount once if provided
  useEffect(() => {
    if (initialStandingParam && initialStandingParam !== "ALL") {
      setFilterStanding(initialStandingParam);
    }
    if (initialPaceParam && initialPaceParam !== "ALL") {
      setFilterPace(initialPaceParam);
    }
    if (initialEngagementParam && initialEngagementParam !== "ALL") {
      setFilterEngagement(initialEngagementParam);
    }
    if (initialStandingParam === "FAILING") {
      setMode("at_risk");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load all students for export
  const { data: allStudents, isLoading } = useAllStudentsExport();
  const rawStudents = useMemo(() => allStudents || [], [allStudents]);

  // Active students filtered in real-time
  const activeStudents = useMemo(() => {
    return rawStudents.filter((s) => {
      // 1. Academic Standing filter
      if (filterStanding !== "ALL") {
        const st = (s.academicStanding || "UNTESTED").toUpperCase();
        if (st !== filterStanding) return false;
      }

      // 2. Calendar Pace filter
      if (filterPace !== "ALL") {
        const p = (s.calendarPace?.status || "NOT_SCHEDULED").toUpperCase();
        if (p !== filterPace) return false;
      }

      // 3. Engagement filter
      if (filterEngagement !== "ALL") {
        const eng = (s.engagement?.status || "ACTIVE").toUpperCase();
        if (eng !== filterEngagement) return false;
      }

      // 4. Guidance Advising filter
      if (filterGuidance !== "ALL") {
        const hasGuidance = Boolean(
          s.activeGuidance ||
            (s.guidanceAssignments || []).find(
              (g: any) =>
                String(g.status).toUpperCase() === "PENDING" ||
                String(g.status).toUpperCase() === "IN_PROGRESS"
            )
        );
        if (filterGuidance === "ASSIGNED" && !hasGuidance) return false;
        if (filterGuidance === "UNASSIGNED" && hasGuidance) return false;
      }

      // 5. Location filter
      if (filterLocation !== "ALL") {
        const loc = (s.location || s.userSettings?.school || "Main Campus").trim();
        if (loc !== filterLocation) return false;
      }

      return true;
    });
  }, [
    rawStudents,
    filterStanding,
    filterPace,
    filterEngagement,
    filterGuidance,
    filterLocation,
  ]);

  const activeCount = activeStudents.length;

  const hasActiveFilters =
    filterStanding !== "ALL" ||
    filterPace !== "ALL" ||
    filterEngagement !== "ALL" ||
    filterGuidance !== "ALL" ||
    filterLocation !== "ALL";

  const handleResetFilters = () => {
    resetFilters();
  };

  // Generated HTML for live preview and export
  const previewHtml = useMemo(() => {
    if (activeStudents.length === 0) return "";

    const filterLabels: string[] = [];
    if (filterStanding !== "ALL") {
      filterLabels.push(`Standing: ${filterStanding}`);
    }
    if (filterPace !== "ALL") {
      filterLabels.push(`Pace: ${filterPace.replace("_", " ")}`);
    }
    if (filterEngagement !== "ALL") {
      filterLabels.push(`Activity: ${filterEngagement.replace("_", " ")}`);
    }
    if (filterGuidance !== "ALL") {
      filterLabels.push(filterGuidance === "ASSIGNED" ? "Has Guidance" : "Unassigned");
    }
    if (filterLocation !== "ALL") {
      filterLabels.push(`Campus: ${filterLocation}`);
    }

    return generateStudentsPdfHtml({
      title:
        mode === "at_risk"
          ? "BoardQuest Student Directory - At-Risk & Intervention Roster"
          : mode === "roster_only"
          ? "BoardQuest Student Directory - Official Enrollment & Attendance Roster"
          : "BoardQuest Student Directory & Advising Roster",
      subtitle: `Official compilation of ${activeCount} student records`,
      students: activeStudents,
      mode,
      includeMetrics,
      includeContactInfo,
      generatedBy: currentUserName,
      filterLabels,
    });
  }, [
    activeStudents,
    activeCount,
    mode,
    includeMetrics,
    includeContactInfo,
    currentUserName,
    filterStanding,
    filterPace,
    filterEngagement,
    filterGuidance,
    filterLocation,
  ]);

  const handlePrintOrSavePdf = useCallback(async () => {
    if (!previewHtml || activeStudents.length === 0) {
      showFeedback.warning("No student records available to export.");
      return;
    }

    setIsPrinting(true);
    try {
      await exportStudentsWithJsPdf(
        previewHtml,
        `Student_Roster_${activeStudents.length}_students.pdf`
      );
      showFeedback.success(
        `PDF exported successfully! Generated ${activeStudents.length} student records with jsPDF.`,
        {
          description: "Your PDF file has been downloaded to your system.",
        }
      );
    } catch (err: any) {
      console.error("jsPDF export error:", err);
      showFeedback.error("Failed to generate PDF with jsPDF.");
    } finally {
      setIsPrinting(false);
    }
  }, [previewHtml, activeStudents.length, setIsPrinting]);

  const handleExportToExcel = useCallback(() => {
    if (activeCount === 0 || activeStudents.length === 0) {
      showFeedback.warning("No student records available to export.");
      return;
    }

    setIsExportingExcel(true);
    try {
      exportStudentsToExcel(activeStudents, {
        mode,
        includeContactInfo,
        includeMetrics,
        institutionName: "PHINMA Education",
      });
      showFeedback.success(
        `Exported ${activeStudents.length} student records to Excel (.xlsx)`,
        {
          description: "Spreadsheet file downloaded to your system.",
        }
      );
    } catch (err: any) {
      showFeedback.error(err?.message || "Failed to generate Excel spreadsheet.");
    } finally {
      setIsExportingExcel(false);
    }
  }, [activeCount, activeStudents, mode, includeContactInfo, includeMetrics, setIsExportingExcel]);

  // Listen for export action events dispatched from sidebar CTAs
  useEffect(() => {
    const handlePrintEvent = () => {
      handlePrintOrSavePdf();
    };
    const handleExcelEvent = () => {
      handleExportToExcel();
    };

    window.addEventListener("boardquest:export-print-pdf", handlePrintEvent);
    window.addEventListener("boardquest:export-excel", handleExcelEvent);

    return () => {
      window.removeEventListener("boardquest:export-print-pdf", handlePrintEvent);
      window.removeEventListener("boardquest:export-excel", handleExcelEvent);
    };
  }, [handlePrintOrSavePdf, handleExportToExcel]);

  return (
    <div className="flex-1 w-full h-full flex flex-col font-sans bg-background text-foreground overflow-hidden">
      {/* Main Workspace Body: Full Width Preview Canvas */}
      <div className="flex-1 w-full flex flex-col overflow-hidden bg-white">
        {/* Right Vector Preview Canvas - Full Width and Height */}
        <main className="flex-1 w-full h-full bg-white overflow-hidden relative flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground p-8">
              <Loader2 className="size-9 animate-spin text-[#A70202]" />
              <p className="text-sm font-semibold text-foreground">
                Retrieving student directory records...
              </p>
              <p className="text-xs text-muted-foreground">
                Compiling academic standing, progress metrics, and cohort status for vector print preview.
              </p>
            </div>
          ) : activeCount === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-muted/20">
              <div className="flex flex-col items-center justify-center gap-3 text-center max-w-md p-8 bg-card border border-border rounded-md shadow-xs">
                <HelpCircle className="size-12 text-muted-foreground/40" />
                <p className="font-semibold text-foreground text-base">
                  No matching students found
                </p>
                <p className="text-xs text-muted-foreground">
                  There are no student records matching the selected filter combination on the sidebar. Try resetting filters or choosing broader options.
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
              id="boardquest-students-fullpage-preview"
              srcDoc={previewHtml}
              title="Student Directory PDF Preview"
              className="w-full h-full border-0 bg-white block"
            />
          )}
        </main>
      </div>
    </div>
  );
}

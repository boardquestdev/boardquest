import React, { useMemo } from "react";
import { useLocation } from "react-router-dom";
import {
  ChevronLeft,
  SlidersHorizontal,
  RotateCcw,
  Printer,
  Loader2,
  FileSpreadsheet,
  Building2,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useReviewCenterExportStore } from "../../store/reviewCenterExportStore";
import { useReviewCenterCandidatesExport } from "../../api/useReviewCenterCandidatesExport";

export interface ReviewCenterExportSidebarProps {
  onBack?: () => void;
  reviewCenterId?: string;
  className?: string;
}

export function ReviewCenterExportSidebar({
  onBack,
  reviewCenterId: propReviewCenterId,
  className = "",
}: ReviewCenterExportSidebarProps) {
  const location = useLocation();

  // Extract reviewCenterId from prop or URL
  const reviewCenterId = useMemo(() => {
    if (propReviewCenterId) return propReviewCenterId;
    const match = location.pathname.match(/\/review-center(?:-management)?\/([^/]+)/);
    return match ? match[1] : undefined;
  }, [propReviewCenterId, location.pathname]);

  const { data, isLoading } = useReviewCenterCandidatesExport(reviewCenterId);
  const rawCandidates = useMemo(() => data?.candidates || [], [data?.candidates]);
  const availableSchoolYears = useMemo(() => data?.schoolYears || [], [data?.schoolYears]);

  const {
    mode,
    setMode,
    includeGameStats,
    setIncludeGameStats,
    includeSchoolYear,
    setIncludeSchoolYear,
    filterSchoolYear,
    setFilterSchoolYear,
    filterGameStatus,
    setFilterGameStatus,
    filterEnrollmentStatus,
    setFilterEnrollmentStatus,
    resetFilters,
    isPrinting,
    isExportingExcel,
  } = useReviewCenterExportStore();

  // Active candidates filtered by criteria in real-time
  const activeCandidates = useMemo(() => {
    return rawCandidates.filter((cand) => {
      // 1. School Year filter
      if (filterSchoolYear !== "ALL" && cand.schoolYear !== filterSchoolYear) {
        return false;
      }

      // 2. Game Status filter
      if (filterGameStatus !== "ALL") {
        const isRegistered = Boolean(cand.studentId || cand.studentDetails);
        if (filterGameStatus === "REGISTERED" && !isRegistered) return false;
        if (filterGameStatus === "UNREGISTERED" && isRegistered) return false;
      }

      // 3. Enrollment Status filter
      if (filterEnrollmentStatus !== "ALL") {
        const stat = (cand.status || "ENROLLED").toUpperCase();
        if (stat !== filterEnrollmentStatus) return false;
      }

      return true;
    });
  }, [
    rawCandidates,
    filterSchoolYear,
    filterGameStatus,
    filterEnrollmentStatus,
  ]);

  const activeCount = activeCandidates.length;
  const totalCount = rawCandidates.length;

  const hasActiveFilters =
    filterSchoolYear !== "ALL" ||
    filterGameStatus !== "ALL" ||
    filterEnrollmentStatus !== "ALL";

  const handlePrintPdf = () => {
    window.dispatchEvent(new CustomEvent("boardquest:export-review-center-print-pdf"));
  };

  const handleExportExcel = () => {
    window.dispatchEvent(new CustomEvent("boardquest:export-review-center-excel"));
  };

  return (
    <div
      className={`w-full flex flex-col h-full overflow-hidden font-sans bg-sidebar text-sidebar-foreground ${className}`}
    >
      {/* 1. Back Row Button */}
      {onBack && (
        <div className="p-2 border-b border-sidebar-border shrink-0">
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            className="flex items-center justify-start gap-2 w-full h-auto px-2 py-1.5 rounded-md border-0 border-none bg-transparent text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer group select-none text-left font-normal"
            title="Back to Review Center"
            aria-label="Back to Review Center"
          >
            <ChevronLeft
              size={15}
              className="shrink-0 text-sidebar-foreground/70 group-hover:text-sidebar-foreground transition-transform group-hover:-translate-x-0.5"
            />
            <Building2 className="size-3.5 text-primary shrink-0" />
            <span className="text-[11.5px] font-semibold text-sidebar-foreground group-hover:text-primary transition-colors truncate tracking-tight">
              Review Center
            </span>
          </Button>
        </div>
      )}

      {/* 2. Subheader: Candidate Filters + Reset Button */}
      <div className="px-3.5 py-2.5 border-b border-sidebar-border flex items-center justify-between shrink-0 bg-sidebar-accent/30">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-primary" />
          <span className="text-xs font-bold uppercase tracking-wider text-sidebar-foreground">
            Roster Filters
          </span>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-6 text-[10.5px] px-2 text-primary hover:bg-sidebar-accent cursor-pointer gap-1 font-semibold rounded-md"
            title="Reset all filters"
          >
            <RotateCcw size={10} />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* 3. Scrollable Filters Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Document Format Section */}
        <div className="space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
            1. Document Format
          </span>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground">
              Layout Type
            </label>
            <Select
              value={mode}
              onValueChange={(val: "comprehensive" | "attendance_roster" | "game_status") =>
                setMode(val)
              }
            >
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="comprehensive" className="text-xs">
                  Full Candidate & Assessment Report
                </SelectItem>
                <SelectItem value="attendance_roster" className="text-xs">
                  Enrollment & Attendance Only
                </SelectItem>
                <SelectItem value="game_status" className="text-xs">
                  BoardQuest Game Progress Only
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Toggles */}
          <div className="space-y-2 pt-1 bg-sidebar-accent/40 p-2.5 rounded-md border border-sidebar-border">
            {mode === "comprehensive" && (
              <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
                <span className="text-xs font-medium text-sidebar-foreground">
                  Include Assessment & Score Stats
                </span>
                <Switch
                  checked={includeGameStats}
                  onCheckedChange={setIncludeGameStats}
                  className="scale-85"
                />
              </label>
            )}

            <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
              <span className="text-xs font-medium text-sidebar-foreground">
                Show S.Y. Identification
              </span>
              <Switch
                checked={includeSchoolYear}
                onCheckedChange={setIncludeSchoolYear}
                className="scale-85"
              />
            </label>
          </div>
        </div>

        <div className="h-px bg-sidebar-border" />

        {/* Candidate Filters Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              2. Filter Candidates
            </span>
            {hasActiveFilters && (
              <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-bold text-primary">
                Active
              </Badge>
            )}
          </div>

          {/* Filter 1: School Year */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>School Year</span>
              {filterSchoolYear !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterSchoolYear} onValueChange={setFilterSchoolYear}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue placeholder="All School Years" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All School Years</SelectItem>
                {availableSchoolYears.map((sy) => (
                  <SelectItem key={sy} value={sy} className="text-xs">
                    S.Y. {sy}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter 2: Game Status */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>BoardQuest Status</span>
              {filterGameStatus !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterGameStatus} onValueChange={setFilterGameStatus}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Game Status</SelectItem>
                <SelectItem value="REGISTERED" className="text-xs">Playing Game (Active)</SelectItem>
                <SelectItem value="UNREGISTERED" className="text-xs">Not in Game Yet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 3: Enrollment Status */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Enrollment Status</span>
              {filterEnrollmentStatus !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterEnrollmentStatus} onValueChange={setFilterEnrollmentStatus}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue placeholder="All Enrollment Status" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Enrollment Status</SelectItem>
                <SelectItem value="ENROLLED" className="text-xs">Enrolled</SelectItem>
                <SelectItem value="COMPLETED" className="text-xs">Completed</SelectItem>
                <SelectItem value="DROPPED" className="text-xs">Dropped</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="h-px bg-sidebar-border" />

        {/* Matching Candidates Summary Stat Box */}
        <div className="p-2.5 bg-sidebar-accent/40 rounded-md border border-sidebar-border space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-muted-foreground">Matching Candidates</span>
            <span className="text-xs font-bold text-sidebar-foreground">
              {activeCount} of {totalCount}
            </span>
          </div>
          <div className="w-full bg-sidebar-border h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                width: `${totalCount > 0 ? (activeCount / totalCount) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 4. Bottom Sticky CTA Buttons */}
      <div className="p-3 border-t border-sidebar-border bg-sidebar shrink-0 flex flex-col gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handlePrintPdf}
          disabled={isLoading || isPrinting || activeCount === 0}
          className="w-full h-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-md gap-1.5 shadow-2xs cursor-pointer"
        >
          {isPrinting ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Download size={13} />
          )}
          <span>Export PDF ({activeCount})</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleExportExcel}
          disabled={isLoading || isPrinting || isExportingExcel || activeCount === 0}
          className="w-full h-8 border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 font-semibold text-xs rounded-md gap-1.5 shadow-2xs cursor-pointer"
        >
          {isExportingExcel ? (
            <Loader2 size={13} className="animate-spin text-emerald-600" />
          ) : (
            <FileSpreadsheet size={13} className="text-emerald-600 dark:text-emerald-400" />
          )}
          <span>Export to Excel ({activeCount})</span>
        </Button>
      </div>
    </div>
  );
}

export default ReviewCenterExportSidebar;

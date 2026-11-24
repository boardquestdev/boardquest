import React, { useMemo } from "react";
import {
  ChevronLeft,
  SlidersHorizontal,
  RotateCcw,
  Printer,
  Loader2,
  FileSpreadsheet,
  GraduationCap,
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
import { useStudentExportStore } from "../../store/studentExportStore";
import { useAllStudentsExport } from "../../api/useStudent";

export interface StudentExportSidebarProps {
  onBack?: () => void;
  className?: string;
}

export function StudentExportSidebar({
  onBack,
  className = "",
}: StudentExportSidebarProps) {
  const { data: allStudents, isLoading } = useAllStudentsExport();
  const rawStudents = useMemo(() => allStudents || [], [allStudents]);

  const {
    mode,
    setMode,
    includeMetrics,
    setIncludeMetrics,
    includeContactInfo,
    setIncludeContactInfo,
    filterStanding,
    setFilterStanding,
    filterPace,
    setFilterPace,
    filterEngagement,
    setFilterEngagement,
    filterGuidance,
    setFilterGuidance,
    filterLocation,
    setFilterLocation,
    resetFilters,
    isPrinting,
    isExportingExcel,
  } = useStudentExportStore();

  const standingCounts = useMemo(() => {
    let passing = 0;
    let failing = 0;
    let untested = 0;
    for (const s of rawStudents) {
      const st = (s.academicStanding || "UNTESTED").toUpperCase();
      if (st === "PASSING") passing++;
      else if (st === "FAILING") failing++;
      else untested++;
    }
    return { passing, failing, untested, total: rawStudents.length };
  }, [rawStudents]);

  const paceCounts = useMemo(() => {
    let onTrack = 0;
    let behind = 0;
    let critical = 0;
    let notScheduled = 0;
    for (const s of rawStudents) {
      const p = (s.calendarPace?.status || "NOT_SCHEDULED").toUpperCase();
      if (p === "ON_TRACK") onTrack++;
      else if (p === "BEHIND") behind++;
      else if (p === "CRITICAL") critical++;
      else notScheduled++;
    }
    return { onTrack, behind, critical, notScheduled };
  }, [rawStudents]);

  const engagementCounts = useMemo(() => {
    let active = 0;
    let lowCadence = 0;
    let dormant = 0;
    for (const s of rawStudents) {
      const eng = (s.engagement?.status || "ACTIVE").toUpperCase();
      if (eng === "ACTIVE") active++;
      else if (eng === "LOW_CADENCE") lowCadence++;
      else if (eng === "DORMANT") dormant++;
    }
    return { active, lowCadence, dormant };
  }, [rawStudents]);

  const availableLocations = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of rawStudents) {
      const loc = (s.location || s.userSettings?.school || "Main Campus").trim();
      map.set(loc, (map.get(loc) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [rawStudents]);

  const activeStudents = useMemo(() => {
    return rawStudents.filter((s) => {
      if (filterStanding !== "ALL") {
        const st = (s.academicStanding || "UNTESTED").toUpperCase();
        if (st !== filterStanding) return false;
      }
      if (filterPace !== "ALL") {
        const p = (s.calendarPace?.status || "NOT_SCHEDULED").toUpperCase();
        if (p !== filterPace) return false;
      }
      if (filterEngagement !== "ALL") {
        const eng = (s.engagement?.status || "ACTIVE").toUpperCase();
        if (eng !== filterEngagement) return false;
      }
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
  const totalCount = rawStudents.length;

  const hasActiveFilters =
    filterStanding !== "ALL" ||
    filterPace !== "ALL" ||
    filterEngagement !== "ALL" ||
    filterGuidance !== "ALL" ||
    filterLocation !== "ALL";

  const handlePrintPdf = () => {
    window.dispatchEvent(new CustomEvent("boardquest:export-print-pdf"));
  };

  const handleExportExcel = () => {
    window.dispatchEvent(new CustomEvent("boardquest:export-excel"));
  };

  return (
    <div className={`w-full flex flex-col h-full overflow-hidden font-sans bg-sidebar text-sidebar-foreground ${className}`}>
      {/* 1. Back Row Button */}
      {onBack && (
        <div className="p-2 border-b border-sidebar-border shrink-0">
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            className="flex items-center justify-start gap-2 w-full h-auto px-2 py-1.5 rounded-md border-0 border-none bg-transparent text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer group select-none text-left font-normal"
            title="Back to Students"
            aria-label="Back to Students"
          >
            <ChevronLeft
              size={15}
              className="shrink-0 text-sidebar-foreground/70 group-hover:text-sidebar-foreground transition-transform group-hover:-translate-x-0.5"
            />
            <GraduationCap className="size-3.5 text-primary shrink-0" />
            <span className="text-[11.5px] font-semibold text-sidebar-foreground group-hover:text-primary transition-colors truncate tracking-tight">
              Student Directory
            </span>
          </Button>
        </div>
      )}

      {/* 2. Subheader: Roster Filters + Reset Button */}
      <div className="px-3.5 py-2.5 border-b border-sidebar-border flex items-center justify-between shrink-0 bg-sidebar-accent/30">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-primary" />
          <span className="text-xs font-bold uppercase tracking-wider text-sidebar-foreground">
            Roster Filters
          </span>
        </div>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-6 text-[11px] px-2 text-primary hover:bg-primary/10 cursor-pointer gap-1 font-semibold rounded-md"
            title="Reset all filters"
          >
            <RotateCcw size={11} />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* 3. Scrollable Filter Options */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4">
        {/* Document Format */}
        <div className="space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
            1. Document Format
          </span>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground">Layout Type</label>
            <Select
              value={mode}
              onValueChange={(val: "comprehensive" | "roster_only" | "at_risk") =>
                setMode(val)
              }
            >
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" className="font-sans">
                <SelectItem value="comprehensive" className="text-xs">
                  Full Academic & Advising Report
                </SelectItem>
                <SelectItem value="roster_only" className="text-xs">
                  Official Enrollment & Attendance Roster
                </SelectItem>
                <SelectItem value="at_risk" className="text-xs">
                  At-Risk & Intervention Roster
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Toggle Switches */}
          <div className="space-y-1.5 pt-0.5 bg-sidebar-accent/40 p-2 rounded-md border border-sidebar-border">
            <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
              <span className="text-[11px] font-medium text-sidebar-foreground">
                Include Metrics & Cohort Stats
              </span>
              <Switch
                checked={includeMetrics}
                onCheckedChange={setIncludeMetrics}
                className="scale-75"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
              <span className="text-[11px] font-medium text-sidebar-foreground">
                Include Location / Campus
              </span>
              <Switch
                checked={includeContactInfo}
                onCheckedChange={setIncludeContactInfo}
                className="scale-75"
              />
            </label>
          </div>
        </div>

        <div className="h-px bg-sidebar-border" />

        {/* Filter Students */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              2. Filter Students
            </span>
            {hasActiveFilters && (
              <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-bold text-primary bg-primary/10">
                Active
              </Badge>
            )}
          </div>

          {/* Filter 1: Academic Standing */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Academic Standing</span>
              {filterStanding !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterStanding} onValueChange={setFilterStanding}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue placeholder="All Standings" />
              </SelectTrigger>
              <SelectContent position="popper" className="font-sans">
                <SelectItem value="ALL" className="text-xs">
                  All Standings ({standingCounts.total})
                </SelectItem>
                <SelectItem value="PASSING" className="text-xs">
                  Passing ≥75% ({standingCounts.passing})
                </SelectItem>
                <SelectItem value="FAILING" className="text-xs">
                  At-Risk &lt;75% ({standingCounts.failing})
                </SelectItem>
                <SelectItem value="UNTESTED" className="text-xs">
                  Untested ({standingCounts.untested})
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 2: Calendar Pace */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Calendar Pace</span>
              {filterPace !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterPace} onValueChange={setFilterPace}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Paces" />
              </SelectTrigger>
              <SelectContent position="popper" className="font-sans">
                <SelectItem value="ALL" className="text-xs">All Paces</SelectItem>
                <SelectItem value="ON_TRACK" className="text-xs">
                  On Track ({paceCounts.onTrack})
                </SelectItem>
                <SelectItem value="BEHIND" className="text-xs">
                  Behind Schedule ({paceCounts.behind})
                </SelectItem>
                <SelectItem value="CRITICAL" className="text-xs">
                  Critical Lag ({paceCounts.critical})
                </SelectItem>
                <SelectItem value="NOT_SCHEDULED" className="text-xs">
                  Unscheduled ({paceCounts.notScheduled})
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 3: Engagement Status */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Activity & Engagement</span>
              {filterEngagement !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterEngagement} onValueChange={setFilterEngagement}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Activity" />
              </SelectTrigger>
              <SelectContent position="popper" className="font-sans">
                <SelectItem value="ALL" className="text-xs">All Activity</SelectItem>
                <SelectItem value="ACTIVE" className="text-xs">
                  Active Recently ({engagementCounts.active})
                </SelectItem>
                <SelectItem value="LOW_CADENCE" className="text-xs">
                  Low Cadence ({engagementCounts.lowCadence})
                </SelectItem>
                <SelectItem value="DORMANT" className="text-xs">
                  Dormant 7d+ ({engagementCounts.dormant})
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 4: Guidance Advising */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Guidance Advising</span>
              {filterGuidance !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterGuidance} onValueChange={setFilterGuidance}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue placeholder="All Guidance Statuses" />
              </SelectTrigger>
              <SelectContent position="popper" className="font-sans">
                <SelectItem value="ALL" className="text-xs">All Guidance Statuses</SelectItem>
                <SelectItem value="ASSIGNED" className="text-xs">Under Active Guidance</SelectItem>
                <SelectItem value="UNASSIGNED" className="text-xs">Unassigned / No Guidance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 5: Campus / Location */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Campus / Location</span>
              {filterLocation !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterLocation} onValueChange={setFilterLocation}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Campuses" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">
                  All Campuses ({availableLocations.length})
                </SelectItem>
                {availableLocations.map((loc) => (
                  <SelectItem key={loc.name} value={loc.name} className="text-xs">
                    {loc.name} ({loc.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="h-px bg-sidebar-border" />

        {/* Matching Students Summary Stat Box */}
        <div className="p-2.5 bg-sidebar-accent/40 rounded-md border border-sidebar-border space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-muted-foreground">Matching Students</span>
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

export default StudentExportSidebar;

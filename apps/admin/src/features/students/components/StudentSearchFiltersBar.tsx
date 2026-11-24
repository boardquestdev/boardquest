import React from "react";
import { Search, X, RotateCcw, UserCheck } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface StudentSearchFiltersBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedAdviseeFilter?: string;
  onAdviseeFilterChange?: (value: string) => void;
  selectedAcademicStanding: string;
  onAcademicStandingChange: (value: string) => void;
  selectedPaceStatus: string;
  onPaceStatusChange: (value: string) => void;
  selectedEngagement: string;
  onEngagementChange: (value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkAssignGuidance?: () => void;
  canAssignGuidance?: boolean;
}

export function StudentSearchFiltersBar({
  searchTerm,
  onSearchChange,
  selectedAdviseeFilter = "ALL",
  onAdviseeFilterChange,
  selectedAcademicStanding,
  onAcademicStandingChange,
  selectedPaceStatus,
  onPaceStatusChange,
  selectedEngagement,
  onEngagementChange,
  onResetFilters,
  hasActiveFilters,
  selectedCount = 0,
  onClearSelection,
  onBulkAssignGuidance,
  canAssignGuidance = false,
}: StudentSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;

  return (
    <div
      role="toolbar"
      aria-label="Student directory toolbar"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] transition-colors font-sans",
        isSelectionMode ? "bg-muted/30" : "bg-card"
      )}
    >
      {isSelectionMode ? (
        /* Selection Mode: Bulk Actions Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary">
                {selectedCount}
              </Badge>
              <span className="text-xs font-semibold text-foreground select-none">
                {selectedCount} student{selectedCount > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-border mx-0.5" aria-hidden="true" />

            {canAssignGuidance && onBulkAssignGuidance && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBulkAssignGuidance}
                className="h-8 text-xs font-medium text-primary hover:bg-primary/10 border-primary/30 gap-1.5 cursor-pointer rounded-md"
              >
                <UserCheck className="size-3.5 text-primary" aria-hidden="true" />
                <span>Bulk Assign Guidance ({selectedCount})</span>
              </Button>
            )}
          </div>

          {onClearSelection && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-md"
            >
              <X className="size-3.5" aria-hidden="true" />
              <span>Cancel selection</span>
            </Button>
          )}
        </div>
      ) : (
        /* Normal Search & Filters Mode */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {/* Search Input */}
            <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder="Search students by name or email..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="text-xs"
              />
              {searchTerm && (
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onSearchChange("")}
                    className="size-5 text-muted-foreground hover:text-foreground cursor-pointer p-0"
                    aria-label="Clear search"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>

            {/* Advisee Filter Dropdown */}
            {onAdviseeFilterChange && (
              <div className="w-[130px] sm:w-[145px]">
                <Select
                  value={selectedAdviseeFilter || "ALL"}
                  onValueChange={onAdviseeFilterChange}
                >
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder="All Students" />
                  </SelectTrigger>
                  <SelectContent align="start" position="popper" className="font-sans">
                    <SelectItem value="ALL" className="text-xs cursor-pointer">
                      All Students
                    </SelectItem>
                    <SelectItem value="MY_ADVISEES" className="text-xs cursor-pointer">
                      My Advisees
                    </SelectItem>
                    <SelectItem value="NOT_MY_ADVISEES" className="text-xs cursor-pointer">
                      Not My Advisee
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Academic Standing Filter */}
            <div className="w-[130px] sm:w-[145px]">
              <Select
                value={selectedAcademicStanding || "ALL"}
                onValueChange={onAcademicStandingChange}
              >
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Standings" />
                </SelectTrigger>
                <SelectContent align="start" position="popper" className="font-sans">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Standings
                  </SelectItem>
                  <SelectItem value="FAILING" className="text-xs cursor-pointer">
                    🚨 Failing (&lt;75%)
                  </SelectItem>
                  <SelectItem value="PASSING" className="text-xs cursor-pointer">
                    Passing (≥75%)
                  </SelectItem>
                  <SelectItem value="UNTESTED" className="text-xs cursor-pointer">
                    Untested
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Calendar Pace Filter */}
            <div className="w-[130px] sm:w-[145px]">
              <Select
                value={selectedPaceStatus || "ALL"}
                onValueChange={onPaceStatusChange}
              >
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Paces" />
                </SelectTrigger>
                <SelectContent align="start" position="popper" className="font-sans">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Paces
                  </SelectItem>
                  <SelectItem value="ON_TRACK" className="text-xs cursor-pointer">
                    On Track
                  </SelectItem>
                  <SelectItem value="BEHIND" className="text-xs cursor-pointer">
                    Behind Schedule
                  </SelectItem>
                  <SelectItem value="CRITICAL" className="text-xs cursor-pointer">
                    Critical Lag
                  </SelectItem>
                  <SelectItem value="NOT_SCHEDULED" className="text-xs cursor-pointer">
                    Unscheduled
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Engagement Filter */}
            <div className="w-[125px] sm:w-[135px]">
              <Select
                value={selectedEngagement || "ALL"}
                onValueChange={onEngagementChange}
              >
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Activity" />
                </SelectTrigger>
                <SelectContent align="start" position="popper" className="font-sans">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Activity
                  </SelectItem>
                  <SelectItem value="ACTIVE" className="text-xs cursor-pointer">
                    Active (≤2d)
                  </SelectItem>
                  <SelectItem value="LOW_CADENCE" className="text-xs cursor-pointer">
                    Low Cadence
                  </SelectItem>
                  <SelectItem value="DORMANT" className="text-xs cursor-pointer">
                    Dormant (5d+)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Active Filters */}
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
                title="Reset all filters"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentSearchFiltersBar;

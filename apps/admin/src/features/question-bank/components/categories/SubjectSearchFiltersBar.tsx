import React from "react";
import { Search, X, RotateCcw, Trash2, List, LayoutGrid } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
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

interface SubjectSearchFiltersBarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedFilter: string;
  onFilterChange: (val: string) => void;
  onResetFilters: () => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkDelete?: () => void;
  viewMode?: "list" | "grid";
  onViewModeChange?: (mode: "list" | "grid") => void;
  canManage?: boolean;
}

export function SubjectSearchFiltersBar({
  searchTerm,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  onResetFilters,
  selectedCount = 0,
  onClearSelection,
  onBulkDelete,
  viewMode = "list",
  onViewModeChange,
  canManage = false,
}: SubjectSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;
  const hasActiveFilters =
    searchTerm.trim() !== "" || selectedFilter !== "ALL";

  return (
    <div
      role="toolbar"
      aria-label="Subject directory toolbar"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-border min-h-[53px] transition-colors",
        isSelectionMode ? "bg-muted/30" : "bg-card"
      )}
    >
      {isSelectionMode ? (
        /* Dynamic Bulk Selection Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary" size="xs">
                {selectedCount}
              </Badge>
              <span className="text-xs font-semibold text-foreground select-none">
                {selectedCount} subject{selectedCount > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-border mx-0.5" aria-hidden="true" />

            {canManage && onBulkDelete && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBulkDelete}
                className="h-8 text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30 gap-1.5 cursor-pointer rounded-lg"
              >
                <Trash2 className="size-3.5 text-destructive" aria-hidden="true" />
                <span>Delete Selected</span>
              </Button>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-lg"
          >
            <X className="size-3.5" aria-hidden="true" />
            <span>Cancel selection</span>
          </Button>
        </div>
      ) : (
        /* Default Search & Filters State Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {/* Search Input */}
            <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
              <InputGroupAddon align="inline-start">
                <Search
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder="Search by subject name, code..."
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

            {/* Content & Module Filter */}
            <div className="w-[150px] sm:w-[160px]">
              <Select value={selectedFilter} onValueChange={onFilterChange}>
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent align="end" position="popper">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Subjects
                  </SelectItem>
                  <SelectItem value="WITH_MODULES" className="text-xs cursor-pointer">
                    With Modules
                  </SelectItem>
                  <SelectItem value="NO_MODULES" className="text-xs cursor-pointer">
                    Needs Modules
                  </SelectItem>
                  <SelectItem value="WITH_QUESTIONS" className="text-xs cursor-pointer">
                    With Questions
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
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>Reset filters</span>
              </Button>
            )}
          </div>

          {/* View Mode Toggle Switcher */}
          {onViewModeChange && (
            <div className="flex items-center border border-border rounded-lg p-0.5 bg-muted/40 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onViewModeChange("list")}
                className={cn(
                  "size-7 rounded-md cursor-pointer transition-colors",
                  viewMode === "list"
                    ? "bg-card text-primary font-bold border border-border/60 hover:bg-card hover:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Table View"
                aria-label="Table View"
              >
                <List className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onViewModeChange("grid")}
                className={cn(
                  "size-7 rounded-md cursor-pointer transition-colors",
                  viewMode === "grid"
                    ? "bg-card text-primary font-bold border border-border/60 hover:bg-card hover:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Cards View"
                aria-label="Cards View"
              >
                <LayoutGrid className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SubjectSearchFiltersBar;

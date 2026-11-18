import React from "react";
import {
  Search,
  X,
  RotateCcw,
  Trash2,
  Plus,
  List,
  LayoutGrid,
} from "lucide-react";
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
import type { SubjectTopicsSearchFiltersBarProps } from "./types";

export function SubjectTopicsSearchFiltersBar({
  searchTerm,
  onSearchChange,
  sortOption,
  onSortChange,
  onResetFilters,
  viewMode,
  onViewModeChange,
  selectedCount = 0,
  onClearSelection,
  onBulkDelete,
  canManage = false,
  isDeletePending = false,
  onAddTopic,
}: SubjectTopicsSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;
  const hasActiveFilters = searchTerm.trim() !== "" || sortOption !== "name-asc";

  return (
    <div
      role="toolbar"
      aria-label="Topics table toolbar"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-border min-h-[53px] transition-colors",
        isSelectionMode ? "bg-muted/30" : "bg-card"
      )}
    >
      {isSelectionMode ? (
        /* Dynamic Selection Mode Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary" size="xs">
                {selectedCount}
              </Badge>
              <span className="text-xs font-semibold text-foreground select-none">
                {selectedCount} topic{selectedCount > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-border mx-0.5" aria-hidden="true" />

            <div className="flex items-center gap-1.5">
              {canManage && onBulkDelete && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkDelete}
                  disabled={isDeletePending}
                  className="h-8 text-xs font-medium text-destructive hover:bg-destructive/10 border-destructive/30 gap-1.5 cursor-pointer rounded-lg"
                >
                  <Trash2 className="size-3.5 text-destructive" aria-hidden="true" />
                  <span>Delete selected</span>
                </Button>
              )}
            </div>
          </div>

          {onClearSelection && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
              className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
            >
              <X className="size-3.5" aria-hidden="true" />
              <span>Clear selection</span>
            </Button>
          )}
        </div>
      ) : (
        /* Normal Search & Filter Controls Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {/* Search Input */}
            <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder="Search topics by name..."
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

            {/* Sort Dropdown */}
            <div className="w-[150px] sm:w-[160px]">
              <Select value={sortOption} onValueChange={onSortChange}>
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="Sort topics..." />
                </SelectTrigger>
                <SelectContent align="start" position="popper">
                  <SelectItem value="name-asc" className="text-xs cursor-pointer">
                    Alphabetical (A - Z)
                  </SelectItem>
                  <SelectItem value="name-desc" className="text-xs cursor-pointer">
                    Alphabetical (Z - A)
                  </SelectItem>
                  <SelectItem value="questions-high" className="text-xs cursor-pointer">
                    Most Questions
                  </SelectItem>
                  <SelectItem value="questions-low" className="text-xs cursor-pointer">
                    Fewest Questions
                  </SelectItem>
                  <SelectItem value="newest" className="text-xs cursor-pointer">
                    Recently Added
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Filters Button */}
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            )}
          </div>

          {/* View Mode Toggle & Add Topic */}
          <div className="flex items-center gap-2 shrink-0">
            {/* View Mode Toggle */}
            <div className="flex items-center border border-border rounded-lg p-0.5 bg-muted/40">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => onViewModeChange("list")}
                className={cn(
                  "p-1.5 size-auto rounded-md transition-colors cursor-pointer",
                  viewMode === "list"
                    ? "bg-card text-primary shadow-2xs font-bold border border-border/60 hover:bg-card hover:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Table List View"
                aria-label="Table List View"
              >
                <List className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => onViewModeChange("grid")}
                className={cn(
                  "p-1.5 size-auto rounded-md transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-card text-primary shadow-2xs font-bold border border-border/60 hover:bg-card hover:text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Cards Grid View"
                aria-label="Cards Grid View"
              >
                <LayoutGrid className="size-3.5" aria-hidden="true" />
              </Button>
            </div>

            {canManage && onAddTopic && (
              <Button
                type="button"
                size="sm"
                onClick={onAddTopic}
                className="gap-1.5 cursor-pointer font-medium text-xs h-8"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>Add Topic</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SubjectTopicsSearchFiltersBar;

import React from "react";
import {
  Search,
  X,
  RotateCcw,
  RotateCw,
  CheckCircle2,
  Trash2,
  Users,
} from "lucide-react";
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
import type { PendingReviewAuthor } from "../../api/useQuestionBank";
import { cn } from "@/lib/utils";

interface ReviewSearchFiltersBarProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  authors?: PendingReviewAuthor[];
  selectedAuthorId?: string;
  onSelectAuthor?: (authorId: string) => void;
  totalPendingAcrossAuthors?: number;
  selectedDifficulty: string;
  onDifficultyChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkApprove?: () => void;
  onBulkDelete?: () => void;
  isApprovePending?: boolean;
  isDeletePending?: boolean;
  onReload?: () => void;
  isReloading?: boolean;
}

export function ReviewSearchFiltersBar({
  searchTerm,
  onSearchTermChange,
  authors = [],
  selectedAuthorId = "",
  onSelectAuthor,
  totalPendingAcrossAuthors = 0,
  selectedDifficulty,
  onDifficultyChange,
  selectedType,
  onTypeChange,
  onResetFilters,
  hasActiveFilters,
  selectedCount = 0,
  onClearSelection,
  onBulkApprove,
  onBulkDelete,
  isApprovePending = false,
  isDeletePending = false,
  onReload,
  isReloading = false,
}: ReviewSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;

  return (
    <div
      role="toolbar"
      aria-label="Review questions toolbar"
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
                {selectedCount} question{selectedCount > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-border mx-0.5" aria-hidden="true" />

            <div className="flex items-center gap-1.5 flex-wrap">
              {onBulkApprove && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkApprove}
                  disabled={isApprovePending}
                  className="h-8 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 border-emerald-500/30 gap-1.5 cursor-pointer rounded-md"
                >
                  <CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Approve ({selectedCount})</span>
                </Button>
              )}

              {onBulkDelete && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkDelete}
                  disabled={isDeletePending}
                  className="h-8 text-xs font-medium text-destructive hover:bg-destructive/10 border-destructive/30 gap-1.5 cursor-pointer rounded-md"
                >
                  <Trash2 className="size-3.5 text-destructive" aria-hidden="true" />
                  <span>Delete ({selectedCount})</span>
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
              <span>Cancel selection</span>
            </Button>
          )}
        </div>
      ) : (
        /* Normal Search & Filters Mode Toolbar */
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
                placeholder="Search questions, topics, difficulty..."
                value={searchTerm}
                onChange={(e) => onSearchTermChange(e.target.value)}
                className="text-xs"
              />
              {searchTerm && (
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onSearchTermChange("")}
                    className="size-5 text-muted-foreground hover:text-foreground cursor-pointer p-0"
                    aria-label="Clear search"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>

            {/* Submitting Users Dropdown */}
            <div className="w-[155px] sm:w-[175px]">
              <Select
                value={selectedAuthorId || "ALL"}
                onValueChange={(val) => onSelectAuthor?.(val === "ALL" ? "" : val)}
              >
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Submitting Users" />
                </SelectTrigger>
                <SelectContent align="start" position="popper" className="max-h-64 font-sans">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    <div className="flex items-center justify-between w-full gap-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <Users className="size-3 text-primary shrink-0" />
                        <span className="font-semibold truncate">All Users</span>
                      </div>
                      {totalPendingAcrossAuthors !== undefined && (
                        <span className="text-[10px] font-mono text-muted-foreground tabular-nums shrink-0">
                          ({totalPendingAcrossAuthors})
                        </span>
                      )}
                    </div>
                  </SelectItem>
                  {authors.map((author) => (
                    <SelectItem
                      key={author.id}
                      value={author.id}
                      className="text-xs cursor-pointer truncate"
                    >
                      <div className="flex items-center justify-between w-full gap-2">
                        <span className="truncate">{author.name}</span>
                        <span className="text-[10px] font-mono text-muted-foreground tabular-nums shrink-0">
                          ({author.pendingCount})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty Filter */}
            <div className="w-[125px] sm:w-[135px]">
              <Select
                value={selectedDifficulty}
                onValueChange={onDifficultyChange}
              >
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Difficulties" />
                </SelectTrigger>
                <SelectContent align="start" position="popper">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Difficulties
                  </SelectItem>
                  <SelectItem value="EASY" className="text-xs cursor-pointer">
                    Easy
                  </SelectItem>
                  <SelectItem value="MEDIUM" className="text-xs cursor-pointer">
                    Medium
                  </SelectItem>
                  <SelectItem value="HARD" className="text-xs cursor-pointer">
                    Hard
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Question Type Filter */}
            <div className="w-[125px] sm:w-[135px]">
              <Select
                value={selectedType}
                onValueChange={onTypeChange}
              >
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent align="start" position="popper">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Types
                  </SelectItem>
                  <SelectItem value="MCQ" className="text-xs cursor-pointer">
                    Multiple Choice
                  </SelectItem>
                  <SelectItem value="TRUE_FALSE" className="text-xs cursor-pointer">
                    True / False
                  </SelectItem>
                  <SelectItem value="SHORT_ANSWER" className="text-xs cursor-pointer">
                    Short Answer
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

          {/* Reload action */}
          {onReload && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onReload}
              disabled={isReloading}
              className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
              title="Reload questions"
            >
              <RotateCw
                className={cn("size-3.5", isReloading && "animate-spin")}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Reload</span>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default ReviewSearchFiltersBar;

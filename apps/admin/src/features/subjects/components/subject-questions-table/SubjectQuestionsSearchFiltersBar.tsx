import React from "react";
import {
  Search,
  X,
  RotateCcw,
  CheckCircle2,
  Trash2,
  Plus,
  Sparkles,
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
import { ExportPdfButton } from "@/features/question-bank";
import { cn } from "@/lib/utils";

interface SubjectQuestionsSearchFiltersBarProps {
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedDifficulty: string;
  onDifficultyChange: (val: string) => void;
  selectedType: string;
  onTypeChange: (val: string) => void;
  selectedStatus: string;
  onStatusChange: (val: string) => void;
  onResetFilters: () => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkApprove?: () => void;
  onBulkDelete?: () => void;
  onBulkParaphrase?: () => void;
  canManage?: boolean;
  canManageBulk?: boolean;
  isApprovePending?: boolean;
  isDeletePending?: boolean;
  onAddQuestion?: () => void;
}

export function SubjectQuestionsSearchFiltersBar({
  categoryId,
  categoryName,
  totalQuestions,
  searchTerm,
  onSearchChange,
  selectedDifficulty,
  onDifficultyChange,
  selectedType,
  onTypeChange,
  selectedStatus,
  onStatusChange,
  onResetFilters,
  selectedCount = 0,
  onClearSelection,
  onBulkApprove,
  onBulkDelete,
  onBulkParaphrase,
  canManage = false,
  canManageBulk = false,
  isApprovePending = false,
  isDeletePending = false,
  onAddQuestion,
}: SubjectQuestionsSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedDifficulty !== "ALL" ||
    selectedType !== "ALL" ||
    selectedStatus !== "ALL";

  return (
    <div
      role="toolbar"
      aria-label="Questions table toolbar"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] transition-colors",
        isSelectionMode ? "bg-muted/30" : "bg-card"
      )}
    >
      {isSelectionMode ? (
        /* Dynamic Selection Mode Toolbar */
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
              {canManageBulk && onBulkApprove && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkApprove}
                  disabled={isApprovePending}
                  className="h-8 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 border-emerald-500/30 gap-1.5 cursor-pointer rounded-md"
                >
                  <CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Approve</span>
                </Button>
              )}

              {canManageBulk && onBulkParaphrase && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkParaphrase}
                  className="h-8 text-xs font-medium text-primary hover:bg-primary/10 border-primary/30 gap-1.5 cursor-pointer rounded-md"
                >
                  <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Paraphrase</span>
                </Button>
              )}

              {canManageBulk && onBulkDelete && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkDelete}
                  disabled={isDeletePending}
                  className="h-8 text-xs font-medium text-destructive hover:bg-destructive/10 border-destructive/30 gap-1.5 cursor-pointer rounded-md"
                >
                  <Trash2 className="size-3.5 text-destructive" aria-hidden="true" />
                  <span>Delete</span>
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
                placeholder="Search questions in subject..."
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

            {/* Difficulty Filter */}
            <div className="w-[125px] sm:w-[130px]">
              <Select value={selectedDifficulty} onValueChange={onDifficultyChange}>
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
            <div className="w-[125px] sm:w-[130px]">
              <Select value={selectedType} onValueChange={onTypeChange}>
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

            {/* Status Filter */}
            <div className="w-[125px] sm:w-[130px]">
              <Select value={selectedStatus} onValueChange={onStatusChange}>
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent align="start" position="popper">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Statuses
                  </SelectItem>
                  <SelectItem value="APPROVED" className="text-xs cursor-pointer">
                    Approved
                  </SelectItem>
                  <SelectItem value="PENDING_REVIEW" className="text-xs cursor-pointer">
                    Pending Review
                  </SelectItem>
                  <SelectItem value="DRAFT" className="text-xs cursor-pointer">
                    Draft
                  </SelectItem>
                  <SelectItem value="REJECTED" className="text-xs cursor-pointer">
                    Rejected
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

          {/* Action Buttons: Export PDF & Add Question */}
          <div className="flex items-center gap-2 shrink-0">
            <ExportPdfButton
              currentCategory={categoryId}
              currentCategoryName={categoryName}
              totalApprovedCount={totalQuestions}
            />
            {canManage && onAddQuestion && (
              <Button
                type="button"
                size="sm"
                onClick={onAddQuestion}
                className="gap-1.5 cursor-pointer font-medium text-xs h-8"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>Add Question</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SubjectQuestionsSearchFiltersBar;

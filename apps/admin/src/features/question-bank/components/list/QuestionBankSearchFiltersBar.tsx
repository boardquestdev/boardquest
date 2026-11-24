import React from "react";
import {
  Search,
  X,
  RotateCcw,
  RotateCw,
  CheckCircle2,
  Trash2,
  Sparkles,
  BookOpen,
  Send,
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
import { cn } from "@/lib/utils";

interface QuestionBankSearchFiltersBarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedCategory?: string;
  onCategoryChange?: (val: string) => void;
  categories?: any[];
  totalQuestionsCount?: number;
  getQuestionCount?: (cat: any) => number;
  selectedTopic?: string;
  onTopicChange?: (val: string) => void;
  topics?: { id: string; name: string }[];
  selectedDifficulty: string;
  onDifficultyChange: (val: string) => void;
  selectedType: string;
  onTypeChange: (val: string) => void;
  onResetFilters: () => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkApprove?: () => void;
  onBulkSubmitForReview?: () => void;
  onBulkDelete?: () => void;
  onBulkParaphrase?: () => void;
  canManageBulk?: boolean;
  isApprovePending?: boolean;
  isSubmitPending?: boolean;
  isDeletePending?: boolean;
  isBankView?: boolean;
  onReload?: () => void;
  isReloading?: boolean;
}

export function QuestionBankSearchFiltersBar({
  searchTerm,
  onSearchChange,
  selectedCategory = "",
  onCategoryChange,
  categories = [],
  totalQuestionsCount,
  getQuestionCount,
  selectedTopic = "",
  onTopicChange,
  topics = [],
  selectedDifficulty,
  onDifficultyChange,
  selectedType,
  onTypeChange,
  onResetFilters,
  selectedCount = 0,
  onClearSelection,
  onBulkApprove,
  onBulkSubmitForReview,
  onBulkDelete,
  onBulkParaphrase,
  canManageBulk = false,
  isApprovePending = false,
  isSubmitPending = false,
  isDeletePending = false,
  isBankView = false,
  onReload,
  isReloading = false,
}: QuestionBankSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    (selectedCategory !== "" && selectedCategory !== "ALL") ||
    (selectedTopic !== "" && selectedTopic !== "ALL") ||
    (selectedDifficulty !== "" && selectedDifficulty !== "ALL") ||
    (selectedType !== "" && selectedType !== "ALL");

  return (
    <div
      role="toolbar"
      aria-label="Question bank toolbar"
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
              {onBulkParaphrase && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onBulkParaphrase}
                  className="h-8 text-xs font-medium text-primary hover:bg-primary/10 border-primary/30 gap-1.5 cursor-pointer rounded-md"
                  title={
                    selectedCount > 5
                      ? "Paraphrase batch is limited to 5 questions"
                      : "Paraphrase selected questions with AI"
                  }
                >
                  <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Paraphrase</span>
                  {selectedCount > 5 && (
                    <span className="text-[10px] font-bold px-1 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400">
                      Max 5
                    </span>
                  )}
                </Button>
              )}

              {onBulkSubmitForReview && (
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={onBulkSubmitForReview}
                  disabled={isSubmitPending}
                  className="h-8 text-xs font-medium gap-1.5 cursor-pointer rounded-md bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xs"
                >
                  <Send className="size-3.5" aria-hidden="true" />
                  <span>Submit for Review</span>
                </Button>
              )}

              {canManageBulk && onBulkApprove && !isBankView && (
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

            {/* Subject Filter Dropdown - Aligned in the toolbar with other dropdowns */}
            {categories.length > 0 && onCategoryChange && (
              <div className="w-[145px] sm:w-[165px]">
                <Select
                  value={selectedCategory || "ALL"}
                  onValueChange={(val) =>
                    onCategoryChange(val === "ALL" ? "" : val)
                  }
                >
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent align="start" position="popper" className="max-h-64">
                    <SelectItem value="ALL" className="text-xs cursor-pointer">
                      <div className="flex items-center justify-between w-full gap-2">
                        <div className="flex items-center gap-1.5 truncate">
                          <BookOpen className="size-3 text-primary shrink-0" />
                          <span className="font-semibold truncate">All Subjects</span>
                        </div>
                        {totalQuestionsCount !== undefined && (
                          <span className="text-[10px] font-mono text-muted-foreground tabular-nums shrink-0">
                            ({totalQuestionsCount})
                          </span>
                        )}
                      </div>
                    </SelectItem>
                    {categories.map((cat: any) => {
                      const count = getQuestionCount
                        ? getQuestionCount(cat)
                        : undefined;
                      return (
                        <SelectItem
                          key={cat.id}
                          value={cat.id}
                          className="text-xs cursor-pointer truncate"
                        >
                          <div className="flex items-center justify-between w-full gap-2">
                            <span className="truncate">{cat.name}</span>
                            {count !== undefined && (
                              <span className="text-[10px] font-mono text-muted-foreground tabular-nums shrink-0">
                                ({count})
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Topic Filter Dropdown */}
            {topics.length > 0 && onTopicChange && (
              <div className="w-[130px] sm:w-[145px]">
                <Select
                  value={selectedTopic || "ALL"}
                  onValueChange={(val) => onTopicChange(val === "ALL" ? "" : val)}
                >
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder="All Topics" />
                  </SelectTrigger>
                  <SelectContent align="start" position="popper" className="max-h-60">
                    <SelectItem value="ALL" className="text-xs cursor-pointer">
                      All Topics
                    </SelectItem>
                    {topics.map((t) => (
                      <SelectItem
                        key={t.id || t.name}
                        value={t.name}
                        className="text-xs cursor-pointer truncate"
                      >
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Difficulty Filter */}
            <div className="w-[125px] sm:w-[135px]">
              <Select
                value={selectedDifficulty || "ALL"}
                onValueChange={(val) =>
                  onDifficultyChange(val === "ALL" ? "" : val)
                }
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
                value={selectedType || "ALL"}
                onValueChange={(val) => onTypeChange(val === "ALL" ? "" : val)}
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

          {/* Reload data action */}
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

export default QuestionBankSearchFiltersBar;

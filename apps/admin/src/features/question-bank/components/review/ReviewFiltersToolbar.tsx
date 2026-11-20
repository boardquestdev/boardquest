import React from "react";
import { Search, RotateCcw, LayoutList, Columns2, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PendingReviewAuthor } from "../../api/useQuestionBank";

interface ReviewFiltersToolbarProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  authors?: PendingReviewAuthor[];
  selectedAuthorId?: string;
  onSelectAuthor?: (authorId: string) => void;
  totalPendingAcrossAuthors?: number;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  selectedDifficulty: string;
  onDifficultyChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  viewMode: "table" | "workspace";
  onViewModeChange: (mode: "table" | "workspace") => void;
  hasQuestions: boolean;
}

export function ReviewFiltersToolbar({
  searchTerm,
  onSearchTermChange,
  authors = [],
  selectedAuthorId = "",
  onSelectAuthor,
  totalPendingAcrossAuthors = 0,
  selectedStatus,
  onStatusChange,
  selectedDifficulty,
  onDifficultyChange,
  selectedType,
  onTypeChange,
  onResetFilters,
  hasActiveFilters,
  viewMode,
  onViewModeChange,
  hasQuestions,
}: ReviewFiltersToolbarProps) {
  return (
    <div className="flex flex-col 2xl:flex-row items-stretch 2xl:items-center justify-between gap-2.5 bg-card border border-border p-2.5 px-3 rounded-md shadow-2xs font-sans">
      {/* Search Bar */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground size-3.5" />
        <Input
          type="text"
          placeholder="Search by question, topic, difficulty, or question type..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          className="pl-8 pr-3 h-8 bg-muted/30 border border-border rounded-md text-xs text-foreground focus-visible:ring-1 focus-visible:ring-ring/20 focus-visible:border-primary placeholder:text-muted-foreground w-full"
        />
      </div>

      {/* Filter Dropdowns & Mode Toggle */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Submitting Users Dropdown */}
        <div className="w-full sm:w-[170px] lg:w-[185px]">
          <Select
            value={selectedAuthorId || "ALL"}
            onValueChange={(val) => onSelectAuthor?.(val === "ALL" ? "" : val)}
          >
            <SelectTrigger
              size="sm"
              className="w-full bg-muted/30 border-border text-xs font-semibold text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-1.5 truncate flex-1 min-w-0 mr-1">
                <Users className="size-3.5 text-primary shrink-0" />
                <SelectValue placeholder="All Submitting Users" />
              </div>
            </SelectTrigger>
            <SelectContent align="start" position="popper" className="max-h-64 font-sans">
              <SelectItem value="ALL" className="text-xs cursor-pointer">
                <div className="flex items-center justify-between w-full gap-2">
                  <div className="flex items-center gap-1.5 truncate">
                    <Users className="size-3 text-primary shrink-0" />
                    <span className="font-semibold truncate">All Submitting Users</span>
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

        {/* Status Filter */}
        <div className="w-full sm:w-[135px]">
          <Select value={selectedStatus} onValueChange={onStatusChange}>
            <SelectTrigger
              size="sm"
              className="w-full bg-muted/30 border-border text-xs font-semibold text-foreground cursor-pointer"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent align="start" position="popper">
              <SelectItem value="ALL" className="text-xs cursor-pointer">
                All Statuses
              </SelectItem>
              <SelectItem value="PENDING_REVIEW" className="text-xs cursor-pointer">
                Pending Review
              </SelectItem>
              <SelectItem value="PENDING_REVISION" className="text-xs cursor-pointer">
                Pending Revision
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Difficulty */}
        <div className="w-full sm:w-[125px]">
          <Select value={selectedDifficulty} onValueChange={onDifficultyChange}>
            <SelectTrigger
              size="sm"
              className="w-full bg-muted/30 border-border text-xs font-semibold text-foreground cursor-pointer"
            >
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent align="start" position="popper">
              <SelectItem value="ALL" className="text-xs cursor-pointer">
                All Difficulty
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

        {/* Question Type */}
        <div className="w-full sm:w-[130px]">
          <Select value={selectedType} onValueChange={onTypeChange}>
            <SelectTrigger
              size="sm"
              className="w-full bg-muted/30 border-border text-xs font-semibold text-foreground cursor-pointer"
            >
              <SelectValue placeholder="Question Type" />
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
                Identification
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

        {/* View Mode Switcher Toggle */}
        <div className="flex items-center p-0.5 rounded-md bg-muted/60 border border-border shrink-0 ml-auto">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onViewModeChange("table")}
            className={`h-auto flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-all cursor-pointer ${
              viewMode === "table"
                ? "bg-card text-foreground shadow-2xs font-bold hover:bg-card"
                : "text-muted-foreground hover:text-foreground font-medium"
            }`}
            title="Show Questions Table"
          >
            <LayoutList size={13} />
            <span>Table</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onViewModeChange("workspace")}
            disabled={!hasQuestions}
            className={`h-auto flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-all cursor-pointer disabled:opacity-40 ${
              viewMode === "workspace"
                ? "bg-card text-foreground shadow-2xs font-bold hover:bg-card"
                : "text-muted-foreground hover:text-foreground font-medium"
            }`}
            title="Show Review Workspace"
          >
            <Columns2 size={13} />
            <span>Review Desk</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ReviewFiltersToolbar;

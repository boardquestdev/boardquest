import React from "react";
import { Search, X, RotateCcw, BookOpen, ChevronDown, ChevronRight, ChevronsUpDown } from "lucide-react";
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

export interface EncodingTrackerFiltersBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedSubject: string;
  onSubjectChange: (val: string) => void;
  subjects: { id: string; name: string }[];
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  isAllExpanded?: boolean;
  onToggleExpandAll?: () => void;
  totalSubjects: number;
}

export function EncodingTrackerFiltersBar({
  search,
  onSearchChange,
  selectedSubject,
  onSubjectChange,
  subjects,
  onResetFilters,
  hasActiveFilters,
  isAllExpanded = false,
  onToggleExpandAll,
  totalSubjects,
}: EncodingTrackerFiltersBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Encoding tracker toolbar"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] bg-card font-sans transition-colors"
    >
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {/* Search Input */}
        <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
          <InputGroupAddon align="inline-start">
            <Search className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="text"
            placeholder="Search subject or teacher..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="text-xs"
          />
          {search && (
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

        {/* Subject Filter Dropdown */}
        {subjects.length > 0 && (
          <div className="w-auto min-w-[130px] max-w-[180px]">
            <Select
              value={selectedSubject || "ALL"}
              onValueChange={onSubjectChange}
            >
              <SelectTrigger size="sm" className="w-full text-xs">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent align="start" position="popper" className="max-h-64 font-sans">
                <SelectItem value="ALL" className="text-xs cursor-pointer">
                  <div className="flex items-center gap-1.5 truncate">
                    <BookOpen className="size-3 text-primary shrink-0" />
                    <span className="font-semibold truncate">All Subjects</span>
                  </div>
                </SelectItem>
                {subjects.map((sub) => (
                  <SelectItem
                    key={sub.id}
                    value={sub.id}
                    className="text-xs cursor-pointer truncate"
                  >
                    <span className="truncate">{sub.name}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Reset Active Filters */}
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
            title="Reset filters"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* Right Toolbar Controls: Expand/Collapse All + Total Subjects */}
      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        {onToggleExpandAll && totalSubjects > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleExpandAll}
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5 rounded-md"
          >
            <ChevronsUpDown className="size-3.5" aria-hidden="true" />
            <span>{isAllExpanded ? "Collapse All" : "Expand All"}</span>
          </Button>
        )}

        <Badge variant="secondary" className="font-mono text-xs tabular-nums">
          {totalSubjects} {totalSubjects === 1 ? "subject" : "subjects"}
        </Badge>
      </div>
    </div>
  );
}

export default EncodingTrackerFiltersBar;

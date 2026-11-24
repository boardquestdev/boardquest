import { Search, RotateCcw, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ReviewCenterStudentsFilterToolbarProps {
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  selectedSchoolYear: string;
  onSchoolYearChange: (sy: string) => void;
  schoolYears: string[];
  selectedGameStatus: string;
  onGameStatusChange: (status: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

export default function ReviewCenterStudentsFilterToolbar({
  searchTerm,
  onSearchTermChange,
  selectedSchoolYear,
  onSchoolYearChange,
  schoolYears,
  selectedGameStatus,
  onGameStatusChange,
  onResetFilters,
  hasActiveFilters,
}: ReviewCenterStudentsFilterToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Enrolled candidates toolbar"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] bg-card transition-colors"
    >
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
            placeholder="Search by name, email, ID..."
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

        {/* School Year Filter Dropdown */}
        {schoolYears && schoolYears.length > 0 && (
          <div className="w-[140px] sm:w-[150px]">
            <Select value={selectedSchoolYear} onValueChange={onSchoolYearChange}>
              <SelectTrigger size="sm" className="w-full text-xs">
                <SelectValue placeholder="All School Years" />
              </SelectTrigger>
              <SelectContent align="end" position="popper">
                <SelectItem value="ALL" className="text-xs cursor-pointer">
                  All School Years
                </SelectItem>
                {schoolYears.map((sy) => (
                  <SelectItem key={sy} value={sy} className="text-xs cursor-pointer">
                    S.Y. {sy}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Game Status Filter Dropdown */}
        <div className="w-[150px] sm:w-[160px]">
          <Select value={selectedGameStatus} onValueChange={onGameStatusChange}>
            <SelectTrigger size="sm" className="w-full text-xs">
              <SelectValue placeholder="All Game Statuses" />
            </SelectTrigger>
            <SelectContent align="end" position="popper">
              <SelectItem value="ALL" className="text-xs cursor-pointer">
                All Game Statuses
              </SelectItem>
              <SelectItem value="REGISTERED" className="text-xs cursor-pointer">
                Playing Game
              </SelectItem>
              <SelectItem value="UNREGISTERED" className="text-xs cursor-pointer">
                Not in Game Yet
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
    </div>
  );
}

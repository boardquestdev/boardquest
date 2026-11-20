import { Search, RotateCcw, X, LayoutGrid, List } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ReviewCenterFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  viewMode?: "grid" | "list";
  onViewModeChange?: (mode: "grid" | "list") => void;
}

export default function ReviewCenterFilters({
  searchTerm,
  onSearchChange,
  hasActiveFilters,
  onResetFilters,
  viewMode = "list",
  onViewModeChange,
}: ReviewCenterFiltersProps) {
  return (
    <div
      role="toolbar"
      aria-label="Review center directory toolbar"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] bg-card transition-colors"
    >
      {/* Search Input */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-md h-8 bg-background border-border">
          <InputGroupAddon align="inline-start">
            <Search
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </InputGroupAddon>
          <InputGroupInput
            type="text"
            placeholder="Search review center, representative, email..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="text-xs md:text-xs"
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

      {/* Right Controls: View Mode Switcher */}
      {onViewModeChange && (
        <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
          <div className="flex items-center border border-border rounded-md p-0.5 bg-muted/40">
            <Button
              variant="ghost"
              size="icon-xs"
              type="button"
              onClick={() => onViewModeChange("list")}
              className={cn(
                "px-2 py-1 h-7 text-xs rounded gap-1.5 transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-card text-foreground font-semibold shadow-2xs border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              )}
              title="Table List View"
              aria-label="Table List View"
            >
              <List className="size-3.5" aria-hidden="true" />
              <span>Table</span>
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={cn(
                "px-2 py-1 h-7 text-xs rounded gap-1.5 transition-colors cursor-pointer",
                viewMode === "grid"
                  ? "bg-card text-foreground font-semibold shadow-2xs border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              )}
              title="Cards Grid View"
              aria-label="Cards Grid View"
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              <span>Grid</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

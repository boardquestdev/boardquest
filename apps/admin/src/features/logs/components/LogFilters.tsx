import { Search, X, RotateCcw } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";

interface LogFiltersProps {
  selectedLevel: string;
  onSelectLevel: (level: string) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onResetFilters?: () => void;
}

export default function LogFilters({
  selectedLevel,
  searchTerm,
  onSearchChange,
  onResetFilters,
}: LogFiltersProps) {
  const hasActiveFilters = searchTerm.trim() !== "" || selectedLevel !== "ALL";

  return (
    <div
      role="toolbar"
      aria-label="Logs directory toolbar"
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
            placeholder="Search log messages, actions, sources, or users..."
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
        {hasActiveFilters && onResetFilters && (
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

      {/* Live Stream Indicator */}
      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono bg-muted/40 border border-border/60 px-2.5 py-1 rounded-md select-none">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
          <span>Live Stream (5s)</span>
        </div>
      </div>
    </div>
  );
}

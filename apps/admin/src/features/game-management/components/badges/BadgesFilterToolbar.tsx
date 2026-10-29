import { Search, Plus, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

interface BadgesFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCategory?: string;
  onCategoryChange?: (value: string) => void;
  selectedTier?: string;
  onTierChange?: (value: string) => void;
  selectedStatus?: string;
  onStatusChange?: (value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  onAddBadge: () => void;
}

export default function BadgesFilterToolbar({
  searchTerm,
  onSearchChange,
  onResetFilters,
  hasActiveFilters,
  onAddBadge,
}: BadgesFilterToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-2.5 px-3 rounded-xl border border-border/80 bg-card shadow-2xs w-full font-sans">
      <div className="flex flex-wrap flex-1 items-center gap-2">
        {/* Search Box */}
        <InputGroup className="flex-1 sm:max-w-md min-w-[200px] h-8.5 rounded-lg bg-muted/30 border-border">
          <InputGroupAddon align="inline-start">
            <Search className="w-3.5 h-3.5 text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search badges, rules..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="text-xs font-medium"
          />
          {searchTerm && (
            <InputGroupAddon align="inline-end">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onSearchChange("")}
                className="size-6 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </InputGroupAddon>
          )}
        </InputGroup>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-8.5 text-xs font-semibold text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg px-2.5 cursor-pointer gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset Filters
          </Button>
        )}
      </div>

      {/* Primary Action Button */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          onClick={onAddBadge}
          size="sm"
          className="h-8.5 text-xs font-bold gap-1.5 shadow-xs bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg px-3.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Badge
        </Button>
      </div>
    </div>
  );
}

import { Search, X, RotateCcw, Power, PowerOff } from "lucide-react";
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

interface RanksFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedStatus?: string;
  onStatusChange?: (value: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkActivate?: () => void;
  onBulkDeactivate?: () => void;
}

export default function RanksFilterToolbar({
  searchTerm,
  onSearchChange,
  selectedStatus = "ALL",
  onStatusChange,
  onResetFilters,
  hasActiveFilters,
  selectedCount = 0,
  onClearSelection,
  onBulkActivate,
  onBulkDeactivate,
}: RanksFilterToolbarProps) {
  const isSelectionMode = selectedCount > 0;

  return (
    <div
      role="toolbar"
      aria-label="Aspirant ranks toolbar"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] transition-colors",
        isSelectionMode ? "bg-muted/30" : "bg-card"
      )}
    >
      {isSelectionMode ? (
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary">{selectedCount}</Badge>
              <span className="text-xs font-semibold text-foreground select-none">
                {selectedCount} rank tier{selectedCount > 1 ? "s" : ""} selected
              </span>
            </div>

            <div
              className="hidden sm:block h-4 w-px bg-border mx-0.5"
              aria-hidden="true"
            />

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBulkActivate}
                className="h-8 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 border-emerald-500/30 gap-1.5 cursor-pointer rounded-md"
              >
                <Power className="size-3.5 text-emerald-500" aria-hidden="true" />
                Activate
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBulkDeactivate}
                className="h-8 text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 border-amber-500/30 gap-1.5 cursor-pointer rounded-md"
              >
                <PowerOff className="size-3.5 text-amber-500" aria-hidden="true" />
                Disable
              </Button>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-md"
          >
            <X className="size-3.5" aria-hidden="true" />
            Cancel selection
          </Button>
        </div>
      ) : (
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
              <InputGroupAddon align="inline-start">
                <Search
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder="Search rank title, level, criteria..."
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

            {onStatusChange && (
              <div className="w-[140px] sm:w-[150px]">
                <Select value={selectedStatus} onValueChange={onStatusChange}>
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent align="end" position="popper">
                    <SelectItem value="ALL" className="text-xs cursor-pointer">
                      All Statuses
                    </SelectItem>
                    <SelectItem value="active" className="text-xs cursor-pointer">
                      Active Tiers
                    </SelectItem>
                    <SelectItem value="inactive" className="text-xs cursor-pointer">
                      Disabled
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Reset filters
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

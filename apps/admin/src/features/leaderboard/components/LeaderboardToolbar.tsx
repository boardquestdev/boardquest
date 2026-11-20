import { Search, X, RotateCcw } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LeaderboardToolbarProps {
  searchTerm: string;
  onSearchChange: (searchTerm: string) => void;
  timeHorizon: string;
  onTimeHorizonChange: (timeHorizon: string) => void;
}

export default function LeaderboardToolbar({
  searchTerm,
  onSearchChange,
  timeHorizon,
  onTimeHorizonChange,
}: LeaderboardToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Leaderboard directory toolbar"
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
            placeholder="Search candidate by name or email..."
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

        {/* Reset Search Button */}
        {searchTerm && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onSearchChange("")}
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset search</span>
          </Button>
        )}
      </div>

      {/* Right Side: Time Horizon Selector */}
      <div className="flex items-center gap-2 shrink-0">
        <Select value={timeHorizon} onValueChange={onTimeHorizonChange}>
          <SelectTrigger size="sm" className="w-[125px] sm:w-[130px] text-xs">
            <SelectValue placeholder="Timeframe" />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            <SelectItem value="all-time" className="text-xs cursor-pointer">
              All-Time
            </SelectItem>
            <SelectItem value="monthly" className="text-xs cursor-pointer">
              This Month
            </SelectItem>
            <SelectItem value="weekly" className="text-xs cursor-pointer">
              This Week
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StudentSearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  onReset: () => void;
  isFiltered: boolean;
}

export function StudentSearchBar({
  searchTerm,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  onReset,
  isFiltered,
}: StudentSearchBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-card p-3 rounded-2xl border border-border shadow-xs">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search student name, email, or student ID..."
          className="pl-9 h-9 text-xs rounded-xl bg-background border-border"
        />
      </div>

      {/* Status Filter */}
      <div className="w-full sm:w-40">
        <Select value={selectedStatus} onValueChange={onStatusChange}>
          <SelectTrigger className="h-9 text-xs rounded-xl bg-background border-border">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="ALL" className="text-xs font-semibold">
              All Status
            </SelectItem>
            <SelectItem value="ENROLLED" className="text-xs">
              Enrolled
            </SelectItem>
            <SelectItem value="COMPLETED" className="text-xs">
              Completed
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reset */}
      {isFiltered && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-xl shrink-0 cursor-pointer"
        >
          <RotateCcw className="size-3.5 mr-1" />
          Reset
        </Button>
      )}
    </div>
  );
}

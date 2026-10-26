import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SubjectAssessmentFiltersProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
}

export function SubjectAssessmentFilters({
  searchTerm,
  onSearchChange,
}: SubjectAssessmentFiltersProps) {
  return (
    <div className="bg-card border border-border p-4 rounded-2xl shadow-sm">
      <div className="space-y-1 w-full sm:max-w-md">
        <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
          Search Assessments
        </label>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search title, label (e.g. Mock Board, Quiz 1)..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>
    </div>
  );
}

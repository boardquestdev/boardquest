import { Layers, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SubjectsHeaderProps {
  totalSubjects?: number;
  onAddSubject?: () => void;
}

export function SubjectsHeader({
  totalSubjects = 6,
  onAddSubject,
}: SubjectsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
      <div>
        <h2 className="text-lg font-black text-foreground tracking-tight flex items-center gap-2">
          <Layers className="size-5 text-foreground" />
          <span>Curriculum & Board Examination Subjects</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage standard MTLE licensure subjects and custom institutional subjects, track assessments, and view student grade slips.
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span className="text-xs font-bold text-muted-foreground bg-muted/60 px-3 py-1 rounded-full border border-border hidden sm:inline-block">
          {totalSubjects} Subjects • MTLE & Curriculum
        </span>

        {onAddSubject && (
          <Button
            size="sm"
            onClick={onAddSubject}
            className="font-bold text-xs gap-1.5 h-8 px-3 cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            <span>Add Subject</span>
          </Button>
        )}
      </div>
    </div>
  );
}

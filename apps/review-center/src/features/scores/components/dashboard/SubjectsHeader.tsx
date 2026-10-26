import { Layers } from "lucide-react";

export function SubjectsHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
      <div>
        <h2 className="text-lg font-black text-foreground tracking-tight flex items-center gap-2">
          <Layers className="size-5 text-foreground" />
          <span>MTLE Licensure Examination Subjects</span>
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Select any subject to access quizzes, mock exams, upload scores, and
          view individual student grade slips.
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span className="text-xs font-bold text-muted-foreground bg-muted/60 px-3 py-1 rounded-full border border-border hidden sm:inline-block">
          6 Subjects • 100% Board Weight
        </span>
      </div>
    </div>
  );
}


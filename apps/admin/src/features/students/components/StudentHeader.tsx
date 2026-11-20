import { GraduationCap } from "lucide-react";
import { Badge } from "@/components/reui/badge";
import AddStudentButton from "@/components/custom/button/AddStudentButton";
import ExportStudentsPdfButton from "./button/ExportStudentsPdfButton";

export interface StudentHeaderProps {
  canAddStudent?: boolean;
  title?: string;
  description?: string;
  totalCount?: number;
  currentStanding?: string;
  currentPace?: string;
  currentEngagement?: string;
  onAddStudentClick?: () => void;
  embedded?: boolean;
}

export default function StudentHeader({
  canAddStudent = true,
  title = "Student Directory & Advising",
  description = "Manage enrolled students, academic standing, and guidance advising.",
  totalCount,
  currentStanding,
  currentPace,
  currentEngagement,
  onAddStudentClick,
}: StudentHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-sans pb-1">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <GraduationCap className="size-5 text-primary" aria-hidden="true" />
          <span>{title}</span>
          {totalCount !== undefined && totalCount > 0 && (
            <Badge variant="secondary" className="font-mono text-xs tabular-nums">
              {totalCount} registered
            </Badge>
          )}
        </h1>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
        <ExportStudentsPdfButton
          currentStanding={currentStanding}
          currentPace={currentPace}
          currentEngagement={currentEngagement}
        />
        {canAddStudent && <AddStudentButton onClick={onAddStudentClick} />}
      </div>
    </div>
  );
}

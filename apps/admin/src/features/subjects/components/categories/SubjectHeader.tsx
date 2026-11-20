import React from "react";
import { BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SubjectHeaderProps {
  canManage: boolean;
  onAddSubjectClick?: () => void;
}

export function SubjectHeader({
  canManage,
  onAddSubjectClick,
}: SubjectHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <BookOpen className="size-5 text-primary" aria-hidden="true" />
          Subject Management
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage curriculum subjects, learning modules, question banks, and faculty assignments.
        </p>
      </div>

      {canManage && (
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            onClick={onAddSubjectClick}
            className="gap-1.5 cursor-pointer font-medium"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Subject
          </Button>
        </div>
      )}
    </div>
  );
}

export default SubjectHeader;

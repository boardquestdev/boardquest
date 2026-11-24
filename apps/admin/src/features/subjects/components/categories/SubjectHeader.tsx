import React from "react";
import { BookOpen, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";

interface SubjectHeaderProps {
  canManage: boolean;
  onAddSubjectClick?: () => void;
  totalSubjects?: number;
  onReload?: () => void;
  isReloading?: boolean;
}

export function SubjectHeader({
  canManage,
  onAddSubjectClick,
  totalSubjects,
  onReload,
  isReloading = false,
}: SubjectHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-sans pb-1">
      {/* Title & Identity */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-10 rounded-md bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
          <BookOpen className="size-5 stroke-[2.2]" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight truncate">
              Subject Management
            </h1>
            {typeof totalSubjects === "number" && (
              <Badge
                variant="outline"
                className="font-mono text-xs tabular-nums shrink-0"
              >
                {totalSubjects} {totalSubjects === 1 ? "subject" : "subjects"}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">
            Manage curriculum subjects, learning modules, question banks, and faculty assignments.
          </p>
        </div>
      </div>

      {/* Actions Toolbar */}
      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        {onReload && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReload}
            disabled={isReloading}
            className="cursor-pointer font-medium gap-1.5"
            title="Reload subjects"
          >
            <RefreshCw
              className={cn(isReloading && "animate-spin")}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Reload</span>
          </Button>
        )}

        {canManage && onAddSubjectClick && (
          <Button
            type="button"
            size="sm"
            onClick={onAddSubjectClick}
            className="cursor-pointer font-medium gap-1.5"
          >
            <Plus aria-hidden="true" />
            <span>Add Subject</span>
          </Button>
        )}
      </div>
    </div>
  );
}

export default SubjectHeader;

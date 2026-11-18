import React from "react";
import { Bookmark, RotateCcw, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SubjectTopicsEmptyProps } from "./types";

export function SubjectTopicsEmpty({
  onResetFilters,
  onAddTopic,
  canManage = false,
}: SubjectTopicsEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 min-h-[300px]">
      <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground mb-3">
        <Bookmark className="size-6 text-muted-foreground/80" aria-hidden="true" />
      </div>
      <h3 className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
        No topics found
      </h3>
      <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1 mb-4">
        No topics match your current search criteria. Try clearing your search or add a new topic to this subject.
      </p>
      <div className="flex items-center gap-2">
        {onResetFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="gap-1.5 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset search</span>
          </Button>
        )}
        {canManage && onAddTopic && (
          <Button
            type="button"
            size="sm"
            onClick={onAddTopic}
            className="gap-1.5 text-xs font-medium cursor-pointer"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Add topic</span>
          </Button>
        )}
      </div>
    </div>
  );
}

export default SubjectTopicsEmpty;

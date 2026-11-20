import React from "react";
import { BookOpen, Plus, RotateCcw } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import type { SubjectTableEmptyProps } from "./types";

export function SubjectTableEmpty({
  onResetFilters,
  onAddSubject,
  canManage = false,
}: SubjectTableEmptyProps) {
  return (
    <div className="py-12 px-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookOpen className="size-4" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No Subjects Found</EmptyTitle>
          <EmptyDescription>
            No academic subjects or curriculum categories match your current search and filter criteria.
          </EmptyDescription>
        </EmptyHeader>
        <div className="flex items-center gap-2 mt-2">
          {onResetFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="cursor-pointer text-xs gap-1.5"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </Button>
          )}
          {canManage && onAddSubject && (
            <Button
              type="button"
              size="sm"
              onClick={onAddSubject}
              className="cursor-pointer text-xs gap-1.5"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Add Subject</span>
            </Button>
          )}
        </div>
      </Empty>
    </div>
  );
}

export default SubjectTableEmpty;

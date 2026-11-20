import React from "react";
import { FileQuestion, RotateCcw } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

interface QuestionTableEmptyProps {
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
}

export function QuestionTableEmpty({
  onResetFilters,
  hasActiveFilters = false,
}: QuestionTableEmptyProps) {
  return (
    <div className="py-12 px-4 font-sans">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestion className="size-5" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            {hasActiveFilters ? "No matching questions" : "No questions found"}
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {hasActiveFilters
              ? "No questions match your current search and filter criteria. Try clearing search or resetting filters."
              : "No questions are currently available in this view. Use the Add Question button above to add questions."}
          </EmptyDescription>
        </EmptyHeader>
        {hasActiveFilters && onResetFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="cursor-pointer text-xs mt-2 gap-1.5"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset filters</span>
          </Button>
        )}
      </Empty>
    </div>
  );
}

export default QuestionTableEmpty;

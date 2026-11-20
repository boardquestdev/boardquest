import React from "react";
import { FileCheck2, RotateCcw } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

interface ReviewTableEmptyProps {
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  selectedAuthorName?: string;
}

export function ReviewTableEmpty({
  onResetFilters,
  hasActiveFilters = false,
  selectedAuthorName,
}: ReviewTableEmptyProps) {
  return (
    <div className="py-14 px-4 font-sans">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileCheck2 className="size-5 text-emerald-500" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            {hasActiveFilters ? "No Matching Review Questions" : "All Questions Reviewed!"}
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {hasActiveFilters
              ? "No questions match your current search and filter criteria. Try clearing search or resetting filters."
              : selectedAuthorName
                ? `There are no remaining questions awaiting review from ${selectedAuthorName}.`
                : "No pending questions are awaiting review in this queue. Great job staying up to date!"}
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

export default ReviewTableEmpty;

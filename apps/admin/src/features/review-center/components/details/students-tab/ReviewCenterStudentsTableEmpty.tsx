import { GraduationCap } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import type { ReviewCenterStudentsTableEmptyProps } from "./studentsTabTypes";

export function ReviewCenterStudentsTableEmpty({
  searchTerm,
  companyName,
  onResetFilters,
}: ReviewCenterStudentsTableEmptyProps) {
  return (
    <div className="py-12 px-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <GraduationCap className="size-4" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            No Enrolled Candidates Found
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {searchTerm
              ? `No candidates matching "${searchTerm}" found for ${companyName || "this review center"}.`
              : `There are currently no candidates enrolled under ${companyName || "this review center"}.`}
          </EmptyDescription>
        </EmptyHeader>
        {onResetFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="cursor-pointer text-xs mt-2"
          >
            Reset filters
          </Button>
        )}
      </Empty>
    </div>
  );
}

export default ReviewCenterStudentsTableEmpty;

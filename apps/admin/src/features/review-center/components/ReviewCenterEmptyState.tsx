import { Building2 } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

interface ReviewCenterEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onAddClick?: () => void;
}

export default function ReviewCenterEmptyState({
  hasActiveFilters,
  onResetFilters,
  onAddClick,
}: ReviewCenterEmptyStateProps) {
  return (
    <div className="py-12 px-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Building2 className="size-4" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            {hasActiveFilters ? "No Matching Review Centers" : "No Review Centers Registered"}
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {hasActiveFilters
              ? "No partner review centers match your search criteria. Try resetting your query."
              : "No review centers are currently registered in the partner directory."}
          </EmptyDescription>
        </EmptyHeader>
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="cursor-pointer text-xs mt-2"
          >
            Reset filters
          </Button>
        ) : onAddClick ? (
          <Button
            type="button"
            size="sm"
            onClick={onAddClick}
            className="cursor-pointer text-xs mt-2 gap-1.5"
          >
            <Building2 className="size-3.5" aria-hidden="true" />
            <span>Add Review Center</span>
          </Button>
        ) : null}
      </Empty>
    </div>
  );
}

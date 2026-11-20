import React from "react";
import { Layers, RotateCcw } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

export interface EncodingTableEmptyProps {
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
}

export function EncodingTableEmpty({
  onResetFilters,
  hasActiveFilters = false,
}: EncodingTableEmptyProps) {
  return (
    <div className="py-14 px-4 font-sans">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Layers className="size-5 text-muted-foreground" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            {hasActiveFilters ? "No matching subjects found" : "No subject quota records found"}
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {hasActiveFilters
              ? "No curriculum subjects match the current status or search filter. Try clearing your search or resetting filters."
              : "No curriculum subjects are currently assigned for encoding tracking."}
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

export default EncodingTableEmpty;

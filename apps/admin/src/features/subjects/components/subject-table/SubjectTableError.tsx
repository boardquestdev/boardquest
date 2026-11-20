import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SubjectTableErrorProps } from "./types";

export function SubjectTableError({ onRetry }: SubjectTableErrorProps) {
  return (
    <div className="py-12 px-4 flex flex-col items-center justify-center text-center gap-3">
      <div className="size-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-semibold text-foreground">
          Failed to load subjects
        </p>
        <p className="text-xs text-muted-foreground max-w-sm">
          An error occurred while retrieving the subjects directory. Please check your connection and try again.
        </p>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="gap-1.5 cursor-pointer text-xs"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
}

export default SubjectTableError;

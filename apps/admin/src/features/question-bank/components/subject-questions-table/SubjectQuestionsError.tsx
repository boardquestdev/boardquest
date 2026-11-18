import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SubjectQuestionsErrorProps } from "./types";

export function SubjectQuestionsError({ onRetry }: SubjectQuestionsErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 sm:p-12 min-h-[300px]">
      <div className="size-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-3">
        <AlertCircle className="size-6" aria-hidden="true" />
      </div>
      <h3 className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
        Failed to load questions
      </h3>
      <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mt-1 mb-4">
        An error occurred while fetching the question bank. Please try again.
      </p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="gap-1.5 text-xs font-medium cursor-pointer"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Try again</span>
        </Button>
      )}
    </div>
  );
}

export default SubjectQuestionsError;

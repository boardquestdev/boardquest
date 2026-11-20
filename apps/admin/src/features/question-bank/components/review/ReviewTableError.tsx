import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReviewTableErrorProps {
  onRetry?: () => void;
  message?: string;
}

export function ReviewTableError({ onRetry, message }: ReviewTableErrorProps) {
  return (
    <div className="py-12 px-4 flex flex-col items-center justify-center text-center gap-3 font-sans">
      <div className="size-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
        <AlertCircle className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-semibold text-foreground">
          Failed to load review questions
        </p>
        <p className="text-xs text-muted-foreground max-w-sm">
          {message || "An error occurred while fetching questions in the review queue. Please try again."}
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

export default ReviewTableError;

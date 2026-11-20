import React from "react";
import { Loader2, UploadCloud, Plus } from "lucide-react";
import { DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { AddQuestionsDialogFooterProps } from "./types";

export function AddQuestionsDialogFooter({
  showFileImport,
  isPending,
  stagedCount,
  onClose,
  onAddAnother,
  onUploadAll,
}: AddQuestionsDialogFooterProps) {
  return (
    <DialogFooter className="px-6 py-3.5 border-t border-border/70 bg-muted/15 flex flex-row items-center justify-between gap-2 shrink-0">
      {/* Left side: Count summary */}
      <div className="text-xs text-muted-foreground font-medium">
        {stagedCount > 0 ? (
          <span>
            <strong className="text-foreground">{stagedCount}</strong> {stagedCount === 1 ? "question" : "questions"} ready for submission
          </span>
        ) : (
          <span>No questions in queue</span>
        )}
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={onClose}
          className="cursor-pointer font-medium"
        >
          Cancel
        </Button>

        {!showFileImport && stagedCount > 0 && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={onAddAnother}
            className="gap-1.5 cursor-pointer font-medium"
          >
            <Plus className="size-3.5" />
            <span>Add Question</span>
          </Button>
        )}

        <Button
          type="button"
          variant="default"
          size="sm"
          disabled={stagedCount === 0 || isPending}
          onClick={onUploadAll}
          className="gap-1.5 cursor-pointer font-medium"
        >
          {isPending ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <UploadCloud className="size-3.5" />
              <span>
                Upload {stagedCount > 0 ? `${stagedCount} ` : ""}Questions
              </span>
            </>
          )}
        </Button>
      </div>
    </DialogFooter>
  );
}

export default AddQuestionsDialogFooter;

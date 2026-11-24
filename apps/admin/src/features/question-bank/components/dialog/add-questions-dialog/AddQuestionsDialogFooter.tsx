import React from "react";
import { Loader2, UploadCloud, FileText } from "lucide-react";
import { SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { AddQuestionsDialogFooterProps } from "./types";

export function AddQuestionsDialogFooter({
  showFileImport,
  isPending,
  isSavingDraft = false,
  stagedCount,
  onClose,
  onSaveDraft,
  onUploadAll,
}: AddQuestionsDialogFooterProps) {
  return (
    <SheetFooter className="mt-auto px-6 py-5 border-t border-border/70 bg-muted/15 flex flex-row items-center justify-between gap-2 shrink-0">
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
          disabled={isPending || isSavingDraft}
          onClick={onClose}
          className="cursor-pointer font-medium"
        >
          Cancel
        </Button>

        {!showFileImport && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={stagedCount === 0 || isPending || isSavingDraft}
            onClick={onSaveDraft}
            className="gap-1.5 cursor-pointer font-medium"
          >
            {isSavingDraft ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving Draft...</span>
              </>
            ) : (
              <>
                <FileText className="size-3.5" />
                <span>Save Draft</span>
              </>
            )}
          </Button>
        )}

        <Button
          type="button"
          variant="default"
          size="sm"
          disabled={stagedCount === 0 || isPending || isSavingDraft}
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
    </SheetFooter>
  );
}

export const AddQuestionsSheetFooter = AddQuestionsDialogFooter;
export default AddQuestionsDialogFooter;

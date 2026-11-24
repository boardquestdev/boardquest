import React from "react";
import { ListPlus, FileSpreadsheet, X, Layers } from "lucide-react";
import {
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import type { AddQuestionsDialogHeaderProps } from "./types";

export function AddQuestionsDialogHeader({
  stagedCount,
  categoryName,
  showFileImport,
  onToggleFileImport,
  onClose,
}: AddQuestionsDialogHeaderProps) {
  return (
    <SheetHeader className="gap-0 flex flex-row justify-between items-start text-left p-6 pb-4 border-b border-border/70 bg-card shrink-0">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-md bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <Layers className="size-4" />
          </div>
          <SheetTitle className="text-lg font-semibold text-foreground tracking-tight flex items-center gap-2">
            Add Questions
            <Badge variant="primary-light">
              {stagedCount} {stagedCount === 1 ? "question" : "questions"} queued
            </Badge>
          </SheetTitle>
        </div>
        <SheetDescription className="text-xs text-muted-foreground mt-0.5">
          {categoryName ? (
            <span>
              Target Subject: <strong className="text-foreground">{categoryName}</strong>. Queue questions one by one or import from spreadsheet, then upload all at once.
            </span>
          ) : (
            "Queue questions individually or import from spreadsheet, then upload all at once."
          )}
        </SheetDescription>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onToggleFileImport}
          className="text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          {showFileImport ? (
            <>
              <ListPlus className="size-3.5 text-primary" />
              <span>Questions List</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="size-3.5 text-primary" />
              <span>Import Spreadsheet</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="size-8 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          aria-label="Close sheet"
        >
          <X className="size-4" />
        </Button>
      </div>
    </SheetHeader>
  );
}

export const AddQuestionsSheetHeader = AddQuestionsDialogHeader;
export default AddQuestionsDialogHeader;

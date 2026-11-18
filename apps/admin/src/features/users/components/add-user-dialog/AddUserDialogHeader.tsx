import React from "react";
import { Users, FileSpreadsheet, X } from "lucide-react";
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { AddUserDialogHeaderProps } from "./types";

export function AddUserDialogHeader({
  showFileImport,
  onToggleFileImport,
  onClose,
}: AddUserDialogHeaderProps) {
  return (
    <DialogHeader className="gap-0 flex flex-row justify-between items-start text-left">
      <div>
        <DialogTitle className="text-[18px] font-semibold text-foreground leading-tight">
          Invite Collaborators
        </DialogTitle>
        <DialogDescription className="text-[14px] text-muted-foreground mt-1.5 leading-normal">
          Add each person with the access they need.
        </DialogDescription>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onToggleFileImport}
          className="text-xs text-muted-foreground hover:text-foreground hover:bg-muted gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          {showFileImport ? (
            <>
              <Users className="size-3.5 text-primary" />
              <span className="hidden sm:inline">Manual Entry</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="size-3.5 text-primary" />
              <span className="hidden sm:inline">Import Spreadsheet</span>
            </>
          )}
        </Button>
        {/* Top-Right Close Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md focus:outline-none focus:ring-1 focus:ring-ring"
          aria-label="Close"
        >
          <X className="size-[18px]" />
        </Button>
      </div>
    </DialogHeader>
  );
}

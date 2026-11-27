import React from "react";
import { FileSpreadsheet, UserPlus, Users } from "lucide-react";
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { AddUserDialogHeaderProps } from "./types";

export function AddUserDialogHeader({
  showFileImport,
  onToggleFileImport,
}: AddUserDialogHeaderProps) {
  return (
    <SheetHeader className="border-b border-border bg-card shrink-0 pr-12">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-9 rounded-md bg-primary/10 text-primary border border-primary/15 flex items-center justify-center shrink-0">
            <UserPlus className="size-4" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <SheetTitle className="tracking-tight truncate">
              Invite Collaborators
            </SheetTitle>
            <SheetDescription className="text-xs">
              Add each person with the access they need.
            </SheetDescription>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onToggleFileImport}
          className="cursor-pointer shrink-0"
        >
          {showFileImport ? (
            <>
              <Users className="text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Manual Entry</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Import Spreadsheet</span>
            </>
          )}
        </Button>
      </div>
    </SheetHeader>
  );
}

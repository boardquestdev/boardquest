import React from "react";
import { Loader2, Send } from "lucide-react";
import { SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { AddUserDialogFooterProps } from "./types";

export function AddUserDialogFooter({
  showFileImport,
  isPending,
  hasAtLeastOneEmail,
  onClose,
  onManualEntry,
  onSendInvitations,
}: AddUserDialogFooterProps) {
  return (
    <SheetFooter className="flex-row items-center justify-end gap-2 border-t border-border bg-muted/20 shrink-0">
      {showFileImport ? (
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onManualEntry}
            className="cursor-pointer"
          >
            Manual Entry
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isPending}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onSendInvitations}
            disabled={!hasAtLeastOneEmail || isPending}
            className="cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send aria-hidden="true" />
                <span>Send invitations</span>
              </>
            )}
          </Button>
        </>
      )}
    </SheetFooter>
  );
}

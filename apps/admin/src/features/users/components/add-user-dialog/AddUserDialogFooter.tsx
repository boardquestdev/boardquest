import React from "react";
import { Loader2, Send } from "lucide-react";
import { DialogFooter } from "@/components/ui/dialog";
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
    <DialogFooter className="mt-8 flex items-center justify-end gap-2.5 py-2">
      {showFileImport ? (
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-lg bg-background hover:bg-muted border border-border text-sm font-medium text-foreground cursor-pointer transition-colors"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onManualEntry}
            className="rounded-lg border border-border text-sm font-medium cursor-pointer transition-colors"
          >
            Manual Entry
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="px-4 rounded-lg bg-background hover:bg-muted border border-border text-sm font-medium text-foreground cursor-pointer transition-colors"
          >
            Cancel
          </Button>

          {/* "Send invitations" Button */}
          <Button
            type="button"
            onClick={onSendInvitations}
            disabled={!hasAtLeastOneEmail || isPending}
            className="px-4 rounded-lg text-sm font-medium gap-2 transition-colors cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none shadow-xs"
          >
            {isPending ? (
              <Loader2 className="size-[15px] animate-spin" />
            ) : (
              <Send className="size-[15px]" />
            )}
            <span>
              {isPending ? "Sending..." : "Send invitations"}
            </span>
          </Button>
        </>
      )}
    </DialogFooter>
  );
}

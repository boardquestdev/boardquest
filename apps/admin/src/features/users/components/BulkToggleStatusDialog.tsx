import { Power, PowerOff, ShieldAlert, Loader2 } from "lucide-react";
import { showFeedback } from "@/components/modal";
import { useBulkToggleUserStatus, useActiveDean } from "@/features/users/api/useUsers";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { UserMember } from "../types/types";

interface BulkToggleStatusDialogProps {
  selectedUsers: UserMember[];
  action: "activate" | "deactivate" | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function BulkToggleStatusDialog({
  selectedUsers,
  action,
  onClose,
  onSuccess,
}: BulkToggleStatusDialogProps) {
  const bulkToggleMutation = useBulkToggleUserStatus();
  const isOpen = Boolean(action && selectedUsers.length > 0);
  const isActivating = action === "activate";

  // Check if any selected user is a Dean
  const hasDeanInSelection = selectedUsers.some(
    (u) => String(u.role || "").toUpperCase() === "DEAN"
  );

  // Check if there is currently an active Dean in the system
  const { data: activeDean, isLoading: isLoadingDean } = useActiveDean(
    isOpen && isActivating && hasDeanInSelection
  );

  const hasActiveDeanConflict = Boolean(
    isActivating &&
      hasDeanInSelection &&
      activeDean &&
      !selectedUsers.some((u) => u.id === activeDean.id)
  );

  const handleConfirmAction = () => {
    if (!action || selectedUsers.length === 0) return;

    const ids = selectedUsers.map((u) => u.id);
    const nextStatus = isActivating ? "ACTIVE" : "DEACTIVATED";

    bulkToggleMutation.mutate(
      {
        ids,
        accountStatus: nextStatus,
        isActive: isActivating,
      },
      {
        onSuccess: (results: any) => {
          const fulfilled = results?.filter(
            (r: any) => r.status === "fulfilled"
          )?.length ?? ids.length;

          showFeedback.success(
            `Successfully ${isActivating ? "activated" : "deactivated"} ${fulfilled} account${fulfilled > 1 ? "s" : ""}.`
          );
          onClose();
          onSuccess?.();
        },
        onError: (err: any) => {
          showFeedback.error(
            err.response?.data?.message ||
              `Failed to update selected user accounts.`
          );
          onClose();
        },
      }
    );
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-card rounded-2xl p-5 border border-border shadow-xl max-w-md text-foreground font-sans">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base font-bold text-foreground flex items-center gap-2">
            {hasActiveDeanConflict ? (
              <ShieldAlert className="text-amber-500 size-5" aria-hidden="true" />
            ) : isActivating ? (
              <Power className="text-emerald-500 size-5" aria-hidden="true" />
            ) : (
              <PowerOff className="text-amber-500 size-5" aria-hidden="true" />
            )}
            {isActivating
              ? `Activate ${selectedUsers.length} Account${selectedUsers.length > 1 ? "s" : ""}`
              : `Deactivate ${selectedUsers.length} Account${selectedUsers.length > 1 ? "s" : ""}`}
          </AlertDialogTitle>

          {hasActiveDeanConflict && activeDean ? (
            <div className="flex flex-col gap-2 mt-2">
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs flex flex-col gap-1">
                <span className="font-bold text-amber-900 dark:text-amber-200">
                  Sole Active Dean Policy Notice:
                </span>
                <p className="text-muted-foreground leading-relaxed">
                  Activating a Dean will deactivate the currently active Dean (
                  <strong className="text-foreground">{activeDean.name}</strong>).
                </p>
              </div>
              <AlertDialogDescription className="text-xs text-muted-foreground leading-relaxed">
                Are you sure you want to activate these {selectedUsers.length} user accounts?
              </AlertDialogDescription>
            </div>
          ) : (
            <AlertDialogDescription className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              Are you sure you want to{" "}
              {isActivating ? "activate" : "deactivate"}{" "}
              <strong className="text-foreground">
                {selectedUsers.length} selected account{selectedUsers.length > 1 ? "s" : ""}
              </strong>
              ?{" "}
              {isActivating
                ? "Activated accounts will regain full login access."
                : "Deactivated accounts will immediately lose login privileges."}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-5 flex items-center justify-end gap-2">
          <AlertDialogCancel
            disabled={bulkToggleMutation.isPending || isLoadingDean}
            className="rounded-lg bg-muted hover:bg-accent text-foreground border-border text-xs font-semibold px-3.5 py-1.5 cursor-pointer"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleConfirmAction();
            }}
            disabled={bulkToggleMutation.isPending || isLoadingDean}
            className={`rounded-lg text-white text-xs font-semibold px-3.5 py-1.5 cursor-pointer ${
              isActivating
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            {bulkToggleMutation.isPending ? (
              <span className="flex items-center gap-1.5">
                <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                Processing...
              </span>
            ) : (
              `Confirm ${isActivating ? "Activation" : "Deactivation"}`
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

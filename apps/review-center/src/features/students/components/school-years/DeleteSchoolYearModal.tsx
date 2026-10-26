import { useState, useEffect } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useDeleteSchoolYear } from "../../api/useCandidates";

interface DeleteSchoolYearModalProps {
  schoolYear: string | null;
  candidateCount?: number;
  onClose: () => void;
  onSuccess?: (deletedYear: string) => void;
}

export function DeleteSchoolYearModal({
  schoolYear,
  candidateCount = 0,
  onClose,
  onSuccess,
}: DeleteSchoolYearModalProps) {
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");
  const deleteSchoolYearMutation = useDeleteSchoolYear();

  useEffect(() => {
    setDeleteConfirmInput("");
  }, [schoolYear]);

  const handleDeleteSchoolYear = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolYear) return;

    if (deleteConfirmInput.trim() !== schoolYear.trim()) {
      toast.error(`Please type "${schoolYear}" exactly to confirm deletion.`);
      return;
    }

    deleteSchoolYearMutation.mutate(schoolYear, {
      onSuccess: () => {
        toast.success(`School Year ${schoolYear} deleted successfully.`);
        onClose();
        setDeleteConfirmInput("");
        onSuccess?.(schoolYear);
      },
      onError: (err: any) => {
        toast.error(
          err.response?.data?.message || "Failed to delete school year."
        );
      },
    });
  };

  return (
    <Dialog
      open={Boolean(schoolYear)}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          setDeleteConfirmInput("");
        }
      }}
    >
      <DialogContent className="max-w-[440px] p-0 overflow-hidden bg-card border-border rounded-2xl shadow-2xl font-sans">
        <div className="px-5 pt-5 pb-3 border-b border-border/80 bg-destructive/5">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="size-4.5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-destructive tracking-tight">
                Delete School Year
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Confirm deletion for School Year {schoolYear}.
              </DialogDescription>
            </div>
          </div>
        </div>

        <form onSubmit={handleDeleteSchoolYear} className="px-5 py-4 space-y-4">
          {/* Warning Message */}
          <div className="p-3.5 rounded-xl border border-destructive/30 bg-destructive/5 space-y-2">
            <div className="flex items-start gap-2 text-destructive font-bold text-xs">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <span>Notice: Make sure your data is backed up</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Please make sure you have backed up any data inside or that there
              is no data inside this school year before proceeding.
            </p>
            {candidateCount > 0 && (
              <div className="text-[11.5px] font-semibold text-destructive bg-destructive/10 p-2 rounded-lg">
                Deleting this school year will permanently delete {candidateCount}{" "}
                enrolled candidate{candidateCount === 1 ? "" : "s"} and all their
                examination scores.
              </div>
            )}
          </div>

          {/* Confirmation input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground block">
              To confirm, please type{" "}
              <span className="font-mono font-bold text-destructive select-all">
                {schoolYear}
              </span>{" "}
              below:
            </label>
            <Input
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
              placeholder={schoolYear || "YYYY-YYYY"}
              className="h-9.5 text-xs font-mono rounded-xl bg-background border-border"
              autoFocus
              disabled={deleteSchoolYearMutation.isPending}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onClose();
                setDeleteConfirmInput("");
              }}
              className="h-8.5 px-3.5 text-xs rounded-xl border-border cursor-pointer"
              disabled={deleteSchoolYearMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !schoolYear ||
                deleteConfirmInput.trim() !== schoolYear.trim() ||
                deleteSchoolYearMutation.isPending
              }
              className="h-8.5 px-4 text-xs font-bold rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-xs cursor-pointer"
            >
              {deleteSchoolYearMutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  Deleting...
                </>
              ) : (
                "Delete School Year"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

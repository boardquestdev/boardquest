import React, { useState } from "react";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { showFeedback } from "@/components/modal";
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
import type { Category } from "../../api/useCategories";

interface BulkDeleteSubjectsDialogProps {
  selectedSubjects: Category[];
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function BulkDeleteSubjectsDialog({
  selectedSubjects,
  open,
  onClose,
  onSuccess,
}: BulkDeleteSubjectsDialogProps) {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (selectedSubjects.length === 0) return;

    setIsDeleting(true);
    const ids = selectedSubjects.map((s) => s.id || s._id).filter(Boolean) as string[];

    try {
      const results = await Promise.allSettled(
        ids.map((id) => axiosPrivate.delete(`/questions/category/single/${id}`))
      );

      const fulfilled = results.filter((r) => r.status === "fulfilled").length;
      const rejected = results.filter((r) => r.status === "rejected").length;

      if (fulfilled > 0) {
        showFeedback.success(
          `Successfully deleted ${fulfilled} subject${fulfilled > 1 ? "s" : ""}.`
        );
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        queryClient.invalidateQueries({ queryKey: ["subjects"] });
        queryClient.invalidateQueries({ queryKey: ["categoriesTotalCount"] });
        queryClient.invalidateQueries({ queryKey: ["subjectsTotalCount"] });
        onSuccess?.();
      }

      if (rejected > 0) {
        showFeedback.error(
          `Failed to delete ${rejected} subject${rejected > 1 ? "s" : ""}. They may contain questions or active topics.`
        );
      }

      onClose();
    } catch {
      showFeedback.error("An error occurred while deleting selected subjects.");
    } finally {
      setIsDeleting(false);
    }
  };

  const previewNames = selectedSubjects
    .slice(0, 3)
    .map((s) => s.name)
    .join(", ");
  const hasMore = selectedSubjects.length > 3;

  return (
    <AlertDialog open={open} onOpenChange={(val) => !val && !isDeleting && onClose()}>
      <AlertDialogContent className="bg-card rounded-2xl p-5 border border-border shadow-xl max-w-md text-foreground font-sans">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base font-bold text-foreground flex items-center gap-2">
            <Trash2 className="text-destructive size-5" aria-hidden="true" />
            Delete {selectedSubjects.length} Subject{selectedSubjects.length > 1 ? "s" : ""}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-muted-foreground space-y-2 mt-1">
            <span>
              Are you sure you want to permanently delete the selected subjects?
              {previewNames ? (
                <span className="block mt-1 font-medium text-foreground">
                  {previewNames}
                  {hasMore ? ` and ${selectedSubjects.length - 3} more` : ""}
                </span>
              ) : null}
            </span>
            <span className="flex items-center gap-1.5 text-destructive font-medium mt-1">
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
              This action cannot be undone. All related module bindings may be affected.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-4 gap-2">
          <AlertDialogCancel
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="text-xs cursor-pointer"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            disabled={isDeleting}
            onClick={handleConfirmDelete}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground text-xs font-semibold gap-1.5 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Delete Subjects</span>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default BulkDeleteSubjectsDialog;

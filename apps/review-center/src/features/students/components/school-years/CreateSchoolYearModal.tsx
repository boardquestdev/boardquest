import { useState } from "react";
import { Calendar, CalendarPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useCreateSchoolYear } from "../../api/useCandidates";
import {
  formatSchoolYearInput,
  normalizeSchoolYear,
  isValidSchoolYear,
} from "@/lib/utils";

interface CreateSchoolYearModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (createdYear: string) => void;
}

export function CreateSchoolYearModal({
  open,
  onOpenChange,
  onSuccess,
}: CreateSchoolYearModalProps) {
  const [newSchoolYearInput, setNewSchoolYearInput] = useState("");
  const createSchoolYearMutation = useCreateSchoolYear();

  const handleCreateSchoolYear = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = normalizeSchoolYear(newSchoolYearInput);

    if (!isValidSchoolYear(formatted)) {
      toast.error(
        "Please enter a valid school year in YYYY-YYYY format (e.g. 2026-2027)."
      );
      return;
    }

    createSchoolYearMutation.mutate(formatted, {
      onSuccess: () => {
        toast.success(
          `School Year ${formatted} has been added to the database!`
        );
        onOpenChange(false);
        setNewSchoolYearInput("");
        onSuccess?.(formatted);
      },
      onError: (err: any) => {
        toast.error(
          err.response?.data?.message || "Failed to create school year."
        );
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] p-0 overflow-hidden bg-card border-border rounded-2xl shadow-2xl font-sans">
        <div className="px-5 pt-5 pb-3 border-b border-border/80 bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <CalendarPlus className="size-4.5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground tracking-tight">
                New School Year
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Enter a school year to save to the database and start enrolling students.
              </DialogDescription>
            </div>
          </div>
        </div>

        <form onSubmit={handleCreateSchoolYear} className="px-5 py-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Calendar className="size-3.5 text-muted-foreground" />
              <span>School Year</span>
              <span className="text-destructive">*</span>
            </label>
            <Input
              value={newSchoolYearInput}
              onChange={(e) =>
                setNewSchoolYearInput(formatSchoolYearInput(e.target.value))
              }
              onBlur={() =>
                setNewSchoolYearInput(normalizeSchoolYear(newSchoolYearInput))
              }
              placeholder="2026-2027"
              maxLength={9}
              className="h-9.5 text-xs font-mono rounded-xl bg-background border-border"
              autoFocus
              disabled={createSchoolYearMutation.isPending}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-8.5 px-3.5 text-xs rounded-xl border-border cursor-pointer"
              disabled={createSchoolYearMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !newSchoolYearInput.trim() || createSchoolYearMutation.isPending
              }
              className="h-8.5 px-4 text-xs font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs cursor-pointer"
            >
              {createSchoolYearMutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  Saving...
                </>
              ) : (
                "Create School Year"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

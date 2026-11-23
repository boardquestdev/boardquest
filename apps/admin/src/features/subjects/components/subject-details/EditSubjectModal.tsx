import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IconPicker } from "../IconPicker";
import { Pencil } from "lucide-react";

interface EditSubjectModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  subjectName: string;
  onSubjectNameChange: (val: string) => void;
  subjectIcon: string;
  onSubjectIconChange: (val: string) => void;
  subjectWeight?: number | string;
  onSubjectWeightChange?: (val: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function EditSubjectModal({
  isOpen,
  onOpenChange,
  subjectName,
  onSubjectNameChange,
  subjectIcon,
  onSubjectIconChange,
  subjectWeight = 20,
  onSubjectWeightChange,
  isSubmitting,
  onSubmit,
}: EditSubjectModalProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card rounded-md p-6 border border-border shadow-xl max-w-md text-foreground font-sans">
        <form onSubmit={onSubmit}>
          <AlertDialogHeader className="text-left space-y-2">
            <div className="flex flex-row items-center gap-3">
              <div className="p-2.5 bg-primary/10 text-primary rounded-md border border-primary/15 shrink-0">
                <Pencil size={20} className="stroke-[2.5]" />
              </div>
              <AlertDialogTitle className="text-base font-bold text-foreground">
                Edit Subject Category
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Update subject title, board exam weight, or icon.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="py-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Subject Title</Label>
              <Input
                type="text"
                required
                placeholder="Subject Title"
                value={subjectName}
                onChange={(e) => onSubjectNameChange(e.target.value)}
                className="h-10 bg-muted/40 border border-border rounded-md focus-visible:ring-2 focus-visible:ring-ring/20 text-xs text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-foreground">
                  Board Exam Weight (%)
                </Label>
                <span className="text-[10px] text-muted-foreground">
                  PRC weights: 20% major, 10% minor
                </span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="1"
                placeholder="20"
                value={subjectWeight}
                onChange={(e) => onSubjectWeightChange?.(e.target.value)}
                className="h-10 bg-muted/40 border border-border rounded-md focus-visible:ring-2 focus-visible:ring-ring/20 text-xs text-foreground placeholder:text-muted-foreground tabular-nums"
              />
            </div>

            <IconPicker
              selectedIcon={subjectIcon}
              onSelectIcon={onSubjectIconChange}
            />
          </div>

          <AlertDialogFooter className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-md bg-muted hover:bg-accent text-foreground border-border text-xs font-semibold px-4 h-9 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !subjectName.trim()}
              className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold px-5 h-9 cursor-pointer shadow-xs"
            >
              {isSubmitting ? "Updating..." : "Update Subject"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

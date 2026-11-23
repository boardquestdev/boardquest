import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import useAuth from "@/hooks/useAuth";
import { IconPicker } from "../IconPicker";
import { useCreateCategory } from "../../api/useCategories";

interface CreateCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCategoryDialog({
  open,
  onOpenChange,
}: CreateCategoryDialogProps) {
  const { auth } = useAuth();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("BookOpen");
  const [weightPercent, setWeightPercent] = useState<number | string>(20);
  const createCategoryMutation = useCreateCategory();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const authorId =
      (auth as any)?.data?.user?.id ||
      (auth as any)?.user?.id ||
      (auth as any)?.data?.id;

    try {
      await createCategoryMutation.mutateAsync({
        name: name.trim(),
        icon,
        authorId,
        weightPercent: Number(weightPercent) || 0,
      });
      setName("");
      setIcon("BookOpen");
      setWeightPercent(20);
      onOpenChange(false);
    } catch {
      // Error handled by mutation toast
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card rounded-md p-6 border border-border shadow-xl max-w-md text-foreground font-sans">
        <form onSubmit={handleCreate}>
          <AlertDialogHeader className="text-left space-y-2">
            <div className="flex flex-row items-center gap-3">
              <div className="p-2.5 bg-primary/10 text-primary rounded-md border border-primary/15 shrink-0">
                <Plus size={20} className="stroke-[2.5]" />
              </div>
              <AlertDialogTitle className="text-base font-bold text-foreground">
                Create Subject
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Add a new evaluation subject to the curriculum library.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="py-4 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">
                Subject Name *
              </Label>
              <Input
                type="text"
                required
                placeholder="e.g. Clinical Chemistry"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 bg-muted/40 border border-border rounded-md focus-visible:ring-2 focus-visible:ring-ring/20 text-xs text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-foreground">
                  Board Exam Weight (%)
                </Label>
                <span className="text-[10px] text-muted-foreground">
                  Official PRC weights: 20% major, 10% minor
                </span>
              </div>
              <Input
                type="number"
                min="0"
                max="100"
                step="1"
                placeholder="20"
                value={weightPercent}
                onChange={(e) => setWeightPercent(e.target.value)}
                className="h-10 bg-muted/40 border border-border rounded-md focus-visible:ring-2 focus-visible:ring-ring/20 text-xs text-foreground placeholder:text-muted-foreground tabular-nums"
              />
            </div>

            <IconPicker selectedIcon={icon} onSelectIcon={setIcon} />
          </div>

          <AlertDialogFooter className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <AlertDialogCancel
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-md bg-muted hover:bg-accent text-foreground border-border text-xs font-semibold px-4 h-9 cursor-pointer"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={createCategoryMutation.isPending || !name.trim()}
              className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold px-5 h-9 cursor-pointer shadow-xs"
            >
              {createCategoryMutation.isPending
                ? "Creating..."
                : "Save Subject"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default CreateCategoryDialog;

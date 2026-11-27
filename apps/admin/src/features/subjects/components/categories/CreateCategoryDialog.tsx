import React, { useId, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
  const formId = useId();
  const nameInputId = useId();
  const weightInputId = useId();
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:sm:max-w-md sm:max-w-md flex flex-col gap-0 p-0 overflow-hidden bg-background text-foreground"
      >
        <SheetHeader className="border-b border-border bg-card shrink-0 pr-12">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-md bg-primary/10 text-primary border border-primary/15 flex items-center justify-center shrink-0">
              <Plus className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <SheetTitle className="tracking-tight truncate">
                Create Subject
              </SheetTitle>
              <SheetDescription className="text-xs">
                Add a new evaluation subject to the curriculum library.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 min-h-0 bg-background">
          <form
            id={formId}
            onSubmit={handleCreate}
            className="flex flex-col gap-4 p-4 sm:p-5"
          >
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={nameInputId}>Subject Name *</FieldLabel>
                <Input
                  id={nameInputId}
                  type="text"
                  required
                  placeholder="e.g. Clinical Chemistry"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor={weightInputId}>
                  Board Exam Weight (%)
                </FieldLabel>
                <Input
                  id={weightInputId}
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  placeholder="20"
                  value={weightPercent}
                  onChange={(e) => setWeightPercent(e.target.value)}
                  className="tabular-nums"
                />
                <FieldDescription className="text-xs">
                  Official PRC weights: 20% major, 10% minor
                </FieldDescription>
              </Field>

              <IconPicker selectedIcon={icon} onSelectIcon={setIcon} />
            </FieldGroup>
          </form>
        </ScrollArea>

        <SheetFooter className="flex-row items-center justify-end gap-2 border-t border-border bg-muted/20 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={createCategoryMutation.isPending}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            size="sm"
            disabled={createCategoryMutation.isPending || !name.trim()}
            className="cursor-pointer"
          >
            {createCategoryMutation.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                <span>Creating...</span>
              </>
            ) : (
              <span>Save Subject</span>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default CreateCategoryDialog;

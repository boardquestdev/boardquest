import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { BookOpen, Layers, Loader2, Sparkles, Tag, Percent } from "lucide-react";
import { useCreateReviewCenterSubject } from "../api/useSubjects";
import { cn } from "@/lib/utils";

interface AddSubjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (subjectName: string) => void;
}

const COLOR_PRESETS = [
  {
    id: "indigo",
    label: "Indigo / Violet",
    className: "bg-indigo-500",
    themeColor: "from-indigo-500/10 to-violet-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-800",
  },
  {
    id: "teal",
    label: "Teal / Cyan",
    className: "bg-teal-500",
    themeColor: "from-teal-500/10 to-cyan-500/10 text-teal-600 border-teal-200 dark:border-teal-800",
  },
  {
    id: "rose",
    label: "Rose / Coral",
    className: "bg-rose-500",
    themeColor: "from-rose-500/10 to-pink-500/10 text-rose-600 border-rose-200 dark:border-rose-800",
  },
  {
    id: "amber",
    label: "Amber / Orange",
    className: "bg-amber-500",
    themeColor: "from-amber-500/10 to-yellow-500/10 text-amber-600 border-amber-200 dark:border-amber-800",
  },
  {
    id: "emerald",
    label: "Emerald / Green",
    className: "bg-emerald-500",
    themeColor: "from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-800",
  },
  {
    id: "sky",
    label: "Sky / Blue",
    className: "bg-sky-500",
    themeColor: "from-sky-500/10 to-blue-500/10 text-sky-600 border-sky-200 dark:border-sky-800",
  },
];

export function AddSubjectModal({
  open,
  onOpenChange,
  onCreated,
}: AddSubjectModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [weightPercent, setWeightPercent] = useState("0");
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);

  const createMutation = useCreateReviewCenterSubject();

  const handleNameChange = (val: string) => {
    setName(val);
    if (!code || code === name.slice(0, 5).toUpperCase()) {
      setCode(val.trim().replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase());
    }
  };

  const resetForm = () => {
    setName("");
    setCode("");
    setDescription("");
    setWeightPercent("0");
    setSelectedColor(COLOR_PRESETS[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Please enter a subject name.");
      return;
    }

    createMutation.mutate(
      {
        name: trimmedName,
        code: code.trim().toUpperCase() || trimmedName.slice(0, 4).toUpperCase(),
        description: description.trim() || undefined,
        weightPercent: Number(weightPercent) || 0,
        themeColor: selectedColor.themeColor,
      },
      {
        onSuccess: (newSubject) => {
          toast.success(`Subject "${newSubject.name}" created successfully.`);
          onCreated?.(newSubject.name);
          resetForm();
          onOpenChange(false);
        },
        onError: (err: any) => {
          const msg =
            err?.response?.data?.message ||
            err?.message ||
            "Failed to create custom subject.";
          toast.error(msg);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <Layers className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-black">
                Add Curriculum Subject
              </DialogTitle>
              <DialogDescription className="text-xs">
                Add an institutional or elective subject to your review center curriculum.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Subject Name */}
          <div className="space-y-1.5">
            <Label htmlFor="subjectName" className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="size-3.5" />
              <span>Subject Name <span className="text-destructive">*</span></span>
            </Label>
            <Input
              id="subjectName"
              placeholder="e.g. Molecular Diagnostics & Genetics"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="font-medium"
              required
              autoFocus
            />
          </div>

          {/* Code & Weight Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="subjectCode" className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Tag className="size-3.5" />
                <span>Code / Acronym</span>
              </Label>
              <Input
                id="subjectCode"
                placeholder="e.g. MOL-DIAG"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="font-mono uppercase text-xs"
                maxLength={10}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="weightPercent" className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Percent className="size-3.5" />
                <span>Weight % (Optional)</span>
              </Label>
              <Input
                id="weightPercent"
                type="number"
                min="0"
                max="100"
                step="0.5"
                placeholder="0"
                value={weightPercent}
                onChange={(e) => setWeightPercent(e.target.value)}
                className="font-medium text-xs"
              />
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground bg-muted/40 p-2.5 rounded-lg border border-border/60">
            💡 Standard MTLE board subjects have fixed weights totaling 100%. Set <strong>0%</strong> for institutional or refresher drill subjects.
          </p>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="subjectDesc" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Description (Optional)
            </Label>
            <Textarea
              id="subjectDesc"
              placeholder="Brief overview of covered competencies, clinical protocols, and topics..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-none text-xs min-h-[70px]"
            />
          </div>

          {/* Color Tag / Preset */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5" />
              <span>Badge Accent Theme</span>
            </Label>
            <div className="flex items-center gap-2 pt-0.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.label}
                  onClick={() => setSelectedColor(preset)}
                  className={cn(
                    "size-6 rounded-full transition-all cursor-pointer",
                    preset.className,
                    selectedColor.id === preset.id
                      ? "ring-2 ring-primary ring-offset-2 scale-110"
                      : "opacity-75 hover:opacity-100 hover:scale-105"
                  )}
                />
              ))}
            </div>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || !name.trim()}
              className="font-bold gap-1.5 shadow-sm"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Adding Subject...</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>Add Subject</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


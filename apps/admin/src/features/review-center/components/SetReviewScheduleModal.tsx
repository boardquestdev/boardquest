import { useState, useEffect } from "react";
import { 
  Calendar as CalendarIcon, 
  Gamepad2, 
  Tag, 
  AlignLeft, 
  Clock, 
  Sparkles,
  ArrowRight
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { showFeedback } from "@/components/modal";
import type { ReviewSchedule } from "../types/types";
import { useCreateReviewSchedule, useUpdateReviewSchedule } from "../api/useCalendar";

interface SetReviewScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ReviewSchedule | null;
}

export default function SetReviewScheduleModal({
  isOpen,
  onClose,
  initialData,
}: SetReviewScheduleModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Final Comprehensive Review");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");

  const isEditing = Boolean(initialData);
  const createMutation = useCreateReviewSchedule();
  const updateMutation = useUpdateReviewSchedule();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setCategory(initialData.category || "Final Comprehensive Review");
      setStartDate(
        initialData.startDate
          ? new Date(initialData.startDate).toISOString().split("T")[0]
          : ""
      );
      setEndDate(
        initialData.endDate
          ? new Date(initialData.endDate).toISOString().split("T")[0]
          : ""
      );
      setDescription(initialData.description || "");
    } else {
      // Defaults: Start today, end 7 days from now
      const today = new Date();
      const inOneWeek = new Date();
      inOneWeek.setDate(today.getDate() + 7);

      setTitle("");
      setCategory("Final Comprehensive Review");
      setStartDate(today.toISOString().split("T")[0]);
      setEndDate(inOneWeek.toISOString().split("T")[0]);
      setDescription("");
    }
  }, [initialData, isOpen]);

  // Calculate day difference for badge preview
  const durationDays =
    startDate && endDate
      ? Math.max(
          1,
          Math.round(
            (new Date(endDate).getTime() - new Date(startDate).getTime()) /
              (1000 * 60 * 60 * 24)
          ) + 1
        )
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      showFeedback.error("Please enter a title for the review period.");
      return;
    }
    if (!startDate || !endDate) {
      showFeedback.error("Please provide both start and end dates.");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      showFeedback.error("The start date must be before or equal to the end date.");
      return;
    }

    const payload = {
      title: title.trim(),
      companyName: initialData?.companyName || "Institutional (BoardQuest)",
      category,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      description: description.trim(),
    };

    if (isEditing && initialData) {
      updateMutation.mutate(
        { id: initialData.id, data: payload },
        {
          onSuccess: () => {
            showFeedback.success("Final Review schedule updated!");
            onClose();
          },
          onError: (err: any) => {
            showFeedback.error(err.response?.data?.message || "Failed to update review schedule.");
          },
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          showFeedback.success("Final Review period set for students!");
          onClose();
        },
        onError: (err: any) => {
          showFeedback.error(err.response?.data?.message || "Failed to set review schedule.");
        },
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl p-8 bg-card border border-border shadow-2xl rounded-md overflow-hidden font-sans">
        {/* Header styling */}
        <div className="flex items-center gap-3.5 bg-primary -mx-8 -mt-8 p-6 px-8 border-b border-primary/20">
          <div className="w-12 h-12 rounded-md bg-white/10 backdrop-blur-md flex items-center justify-center text-primary-foreground border border-white/20 shadow-inner">
            <CalendarIcon size={24} />
          </div>
          <div>
            <DialogTitle className="text-xl font-bold text-primary-foreground tracking-tight flex items-center gap-2.5">
              {isEditing ? "Edit Game Final Review Period" : "Schedule Final Review for Game"}
              <Sparkles size={18} className="text-amber-300" />
            </DialogTitle>
            <DialogDescription className="text-xs text-primary-foreground/80 mt-1">
              Set the institutional final review and mock exam dates for the BoardQuest game.
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          {/* Review Title */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Gamepad2 size={14} className="text-primary" />
              Final Review Period Title *
            </Label>
            <Input
              type="text"
              placeholder="e.g. 2026 Comprehensive MTLE Final Review Mode"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 bg-muted/40 border border-border rounded-md text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:border-primary text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>

          {/* Category / Mode */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Tag size={14} className="text-muted-foreground shrink-0" />
              Category / Mode
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-10 w-full bg-muted/40 border border-border rounded-md text-xs font-semibold text-foreground focus:ring-2 focus:ring-ring/20 focus:border-primary">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="Final Comprehensive Review" className="text-xs font-medium">
                  Final Comprehensive Review
                </SelectItem>
                <SelectItem value="Mock Board Examination" className="text-xs font-medium">
                  Mock Board Examination
                </SelectItem>
                <SelectItem value="Pre-Board Diagnostic Drill" className="text-xs font-medium">
                  Pre-Board Diagnostic Drill
                </SelectItem>
                <SelectItem value="Subject Intensive Coaching" className="text-xs font-medium">
                  Subject Intensive Coaching
                </SelectItem>
                <SelectItem value="Speed & Mastery Challenge" className="text-xs font-medium">
                  Speed & Mastery Challenge
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* BEAUTIFIED START DATE & END DATE SECTION */}
          <div className="p-4 bg-muted/40 border border-border rounded-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Clock size={14} className="text-primary" />
                Review Duration & Dates
              </span>

              {durationDays !== null && (
                <span className="text-[11px] font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full shadow-2xs">
                  {durationDays} {durationDays === 1 ? "Day" : "Days"} Final Review
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Start Date */}
              <div className="space-y-1.5 min-w-0 bg-card p-3 rounded-md border border-border shadow-2xs">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1.5">
                  <CalendarIcon size={13} className="text-primary" />
                  Start Date *
                </Label>
                <Input
                  type="date"
                  min={isEditing ? undefined : new Date().toISOString().split("T")[0]}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 bg-muted/40 border border-border rounded-md text-xs font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:border-primary"
                  required
                />
              </div>

              {/* End Date */}
              <div className="space-y-1.5 min-w-0 bg-card p-3 rounded-md border border-border shadow-2xs">
                <Label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1.5">
                  <CalendarIcon size={13} className="text-primary" />
                  End Date *
                </Label>
                <Input
                  type="date"
                  min={startDate || new Date().toISOString().split("T")[0]}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 bg-muted/40 border border-border rounded-md text-xs font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:border-primary"
                  required
                />
              </div>
            </div>

            {startDate && endDate && (
              <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-muted-foreground pt-1">
                <span>{new Date(startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                <ArrowRight size={12} className="text-primary" />
                <span>{new Date(endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              </div>
            )}
          </div>

          {/* Notes / Description */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <AlignLeft size={14} className="text-muted-foreground" />
              Description & Guidelines for Students
            </Label>
            <Textarea
              placeholder="Enter guidelines, coverage, or instructions for this game final review..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full p-3 bg-muted/40 border border-border rounded-md text-xs font-medium text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/20 focus:border-primary outline-none transition-colors"
            />
          </div>

          {/* Styled Footer */}
          <div className="bg-muted/40 -mx-8 -mb-8 p-5 px-8 mt-7 rounded-b-3xl border-t border-border flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="h-10 text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-foreground rounded-md px-4 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-md px-5 cursor-pointer shadow-md flex items-center gap-2 transition-colors"
            >
              {isSubmitting && <Spinner size="sm" variant="current" />}
              {isEditing ? "Save Date Changes" : "Set Final Review Period"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

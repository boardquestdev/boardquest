import React, { useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  MessageSquareText,
  Stethoscope,
  Bold,
  Italic,
  Eye,
  PenLine,
} from "lucide-react";
import { FormattedText } from "@/components/common/FormattedText";

interface QuestionCaseStudyToggleProps {
  id?: string;
  isCaseStudy: boolean;
  onCaseStudyChange: (val: boolean) => void;
  className?: string;
}

export function QuestionCaseStudyToggle({
  id = "case-study-toggle",
  isCaseStudy,
  onCaseStudyChange,
  className = "",
}: QuestionCaseStudyToggleProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 px-4 rounded-md border transition-colors duration-200 gap-2.5 ${
        isCaseStudy
          ? "bg-amber-500/10 border-amber-500/35 shadow-2xs"
          : "bg-muted/20 border-border/80 hover:bg-muted/30"
      } ${className}`}
    >
      <div className="flex items-start sm:items-center gap-3">
        <Checkbox
          id={id}
          checked={isCaseStudy}
          onCheckedChange={(checked) => onCaseStudyChange(Boolean(checked))}
          className="mt-0.5 sm:mt-0 data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600"
        />
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Label
              htmlFor={id}
              className="text-xs font-bold text-foreground cursor-pointer select-none"
            >
              Case Study Question
            </Label>
            {/* Dynamic Tag Indicator */}
            {isCaseStudy ? (
              <span className="rounded-md bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-1 animate-in fade-in duration-150">
                <BookOpen size={10} className="stroke-[2.5]" />
                <span>TAGGED AS CASE STUDY</span>
              </span>
            ) : (
              <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground border border-border">
                Standard Question
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground leading-normal">
            Tag this question as a clinical scenario, patient history, or laboratory case study.
          </p>
        </div>
      </div>

      {/* Status indicator pill on right side */}
      <div className="self-end sm:self-center shrink-0">
        {isCaseStudy ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold">
            <Stethoscope size={13} className="text-amber-600 dark:text-amber-400" />
            <span>Clinical Vignette</span>
          </div>
        ) : (
          <span className="text-[10px] font-medium text-muted-foreground">
            Optional Tag
          </span>
        )}
      </div>
    </div>
  );
}

interface QuestionFeedbackInputProps {
  feedback: string;
  onFeedbackChange: (val: string) => void;
  isCaseStudy?: boolean;
}

export function QuestionFeedbackInput({
  feedback,
  onFeedbackChange,
  isCaseStudy = false,
}: QuestionFeedbackInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");

  const formatSelection = (type: "bold" | "italic") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const marker = type === "bold" ? "**" : "*";
    const defaultText = type === "bold" ? "bold text" : "italic text";
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const val = textarea.value;
    const selected = val.substring(start, end);

    let newText: string;
    let newCursorStart = start;
    let newCursorEnd = end;
    const markerLen = marker.length;

    if (
      selected.length >= markerLen * 2 &&
      selected.startsWith(marker) &&
      selected.endsWith(marker)
    ) {
      const unwrapped = selected.slice(markerLen, -markerLen);
      newText = val.substring(0, start) + unwrapped + val.substring(end);
      newCursorStart = start;
      newCursorEnd = start + unwrapped.length;
    } else if (
      start >= markerLen &&
      val.substring(start - markerLen, start) === marker &&
      val.substring(end, end + markerLen) === marker
    ) {
      newText =
        val.substring(0, start - markerLen) +
        selected +
        val.substring(end + markerLen);
      newCursorStart = start - markerLen;
      newCursorEnd = end - markerLen;
    } else if (selected.length > 0) {
      newText =
        val.substring(0, start) + marker + selected + marker + val.substring(end);
      newCursorStart = start + markerLen;
      newCursorEnd = end + markerLen;
    } else {
      newText =
        val.substring(0, start) +
        marker +
        defaultText +
        marker +
        val.substring(end);
      newCursorStart = start + markerLen;
      newCursorEnd = start + markerLen + defaultText.length;
    }

    onFeedbackChange(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorStart, newCursorEnd);
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      formatSelection("bold");
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      formatSelection("italic");
    }
  };

  return (
    <div className="border border-border/80 rounded-md bg-card p-3.5 sm:p-4 shadow-2xs flex flex-col gap-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Label
            htmlFor="question-feedback-input"
            className="text-xs font-bold text-foreground flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquareText size={14} className="text-primary" />
            <span>Diagnostic Feedback & Rationale</span>
            <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">
              Optional
            </span>
          </Label>
        </div>

        <div className="flex items-center gap-2">
          {/* Write / Preview segmented toggle */}
          <div className="flex items-center rounded-md border border-border bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => setEditorMode("write")}
              className={`px-2 py-0.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                editorMode === "write"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <PenLine size={11} />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorMode("preview")}
              className={`px-2 py-0.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                editorMode === "preview"
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye size={11} />
              <span>Preview</span>
            </button>
          </div>

          {/* Quick Bold & Italic buttons */}
          {editorMode === "write" && (
            <div className="flex items-center gap-0.5 pl-1.5 border-l border-border/80">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => formatSelection("bold")}
                className="size-6 rounded text-foreground hover:bg-muted font-bold text-xs cursor-pointer"
                title="Bold (**text**) - Ctrl+B"
              >
                <Bold size={12} className="stroke-[2.5]" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => formatSelection("italic")}
                className="size-6 rounded text-foreground hover:bg-muted italic text-xs cursor-pointer"
                title="Italic (*text*) - Ctrl+I"
              >
                <Italic size={12} className="stroke-[2.5]" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {editorMode === "write" ? (
        <Textarea
          ref={textareaRef}
          id="question-feedback-input"
          value={feedback}
          onChange={(e) => onFeedbackChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isCaseStudy
              ? "Provide optional clinical rationale, diagnostic reasoning, or feedback explaining why the answer is correct for this case study... (Supports **bold** and *italic*)"
              : "Optionally provide step-by-step explanation or feedback explaining why this answer is correct... (Supports **bold** and *italic*)"
          }
          rows={3}
          className="text-xs resize-y bg-background font-normal leading-relaxed focus-visible:ring-1"
        />
      ) : (
        <div className="min-h-[72px] p-3 rounded-md border border-border/80 bg-muted/15 text-foreground text-xs leading-relaxed whitespace-pre-wrap break-words">
          {feedback.trim() ? (
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                Learner Rationale Preview:
              </span>
              <div className="pl-2.5 border-l-2 border-primary/50 text-foreground font-medium text-xs">
                <FormattedText text={feedback} />
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground italic text-xs">
              No rationale entered yet. Switch to Write mode to type an explanation.
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
        <span>Learners can view this rationale after answering assessments.</span>
        {feedback.trim().length > 0 && (
          <span className="font-medium text-foreground">
            {feedback.trim().length} character{feedback.trim().length !== 1 ? "s" : ""}
          </span>
        )}
      </div>
    </div>
  );
}

export function QuestionCaseStudyAndFeedbackSection({
  isCaseStudy,
  onCaseStudyChange,
  feedback,
  onFeedbackChange,
}: QuestionCaseStudyToggleProps & QuestionFeedbackInputProps) {
  return (
    <div className="flex flex-col gap-3.5">
      <QuestionCaseStudyToggle
        isCaseStudy={isCaseStudy}
        onCaseStudyChange={onCaseStudyChange}
      />
      <QuestionFeedbackInput
        feedback={feedback}
        onFeedbackChange={onFeedbackChange}
        isCaseStudy={isCaseStudy}
      />
    </div>
  );
}

export default QuestionCaseStudyAndFeedbackSection;

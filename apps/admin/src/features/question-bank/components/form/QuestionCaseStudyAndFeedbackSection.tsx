import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, MessageSquareText, HelpCircle, Stethoscope } from "lucide-react";

interface QuestionCaseStudyToggleProps {
  isCaseStudy: boolean;
  onCaseStudyChange: (val: boolean) => void;
}

export function QuestionCaseStudyToggle({
  isCaseStudy,
  onCaseStudyChange,
}: QuestionCaseStudyToggleProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 px-4 rounded-xl border transition-all duration-200 gap-2.5 ${
        isCaseStudy
          ? "bg-amber-500/10 border-amber-500/35 shadow-2xs"
          : "bg-muted/20 border-border/80 hover:bg-muted/30"
      }`}
    >
      <div className="flex items-start sm:items-center gap-3">
        <Checkbox
          id="case-study-toggle"
          checked={isCaseStudy}
          onCheckedChange={(checked) => onCaseStudyChange(Boolean(checked))}
          className="mt-0.5 sm:mt-0 data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600"
        />
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Label
              htmlFor="case-study-toggle"
              className="text-xs font-bold text-foreground cursor-pointer select-none"
            >
              Case Study Question
            </Label>
            {/* Dynamic Tag Indicator */}
            {isCaseStudy ? (
              <span className="rounded-md bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-1 animate-in fade-in zoom-in-95 duration-150">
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
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold">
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
  return (
    <div className="border border-border/80 rounded-xl bg-card p-3.5 sm:p-4 shadow-2xs flex flex-col gap-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
        <Label
          htmlFor="question-feedback-input"
          className="text-xs font-bold text-foreground flex items-center gap-1.5 cursor-pointer"
        >
          <MessageSquareText size={14} className="text-primary" />
          <span>Feedback / Explanation</span>
          <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">
            Optional
          </span>
        </Label>
        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
          <HelpCircle size={11} className="text-muted-foreground/70" />
          <span>Learners can view this rationale after answering</span>
        </span>
      </div>

      <Textarea
        id="question-feedback-input"
        value={feedback}
        onChange={(e) => onFeedbackChange(e.target.value)}
        placeholder={
          isCaseStudy
            ? "Provide optional clinical rationale, diagnostic reasoning, or feedback explaining why the answer is correct for this case study..."
            : "Optionally provide step-by-step explanation or feedback explaining why this answer is correct..."
        }
        rows={3}
        className="text-xs resize-y bg-background font-normal leading-relaxed focus-visible:ring-1"
      />
      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
        <span>Leave blank if you do not wish to attach rationale.</span>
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

import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Trash2,
  Check,
  CheckCircle2,
  HelpCircle,
  FileText,
} from "lucide-react";
import type { ExtractedQuestionItem } from "./extractedTypes";
import ExtractedQuestionMetadataEditor from "./ExtractedQuestionMetadataEditor";
import ExtractedQuestionChoicesEditor from "./ExtractedQuestionChoicesEditor";

interface ExtractedQuestionDetailPanelProps {
  index: number;
  question: ExtractedQuestionItem;
  choices: string[];
  onFieldChange: (field: keyof ExtractedQuestionItem, value: any) => void;
  onTypeChange: (newType: string) => void;
  onChoicesChange: (newChoices: string[], newCorrectAnswer?: string) => void;
  onToggleExpand: () => void;
  onDelete: () => void;
}

export default function ExtractedQuestionDetailPanel({
  index,
  question,
  choices,
  onFieldChange,
  onTypeChange,
  onChoicesChange,
  onToggleExpand,
  onDelete,
}: ExtractedQuestionDetailPanelProps) {
  const currentType = question.type || "MULTIPLE_CHOICE";
  const currentDifficulty = question.difficulty || "EASY";
  const currentTopic = question.topic || "General";
  const currentCorrectAnswer = question.correctAnswer || "";

  return (
    <TableRow className="bg-muted/15 border-b border-border/80">
      <TableCell colSpan={7} className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 bg-card border border-border rounded-md p-4 md:p-5 shadow-xs animate-in fade-in-50 duration-150">
          {/* Header Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-border/70">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                #{index + 1}
              </span>
              <h4 className="text-xs font-bold text-foreground">
                Question Configuration & Editor
              </h4>
              <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline">
                (Changes persist automatically)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="h-7 px-2.5 text-xs text-destructive hover:bg-destructive/10 rounded-md flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} />
                <span>Remove</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onToggleExpand}
                className="h-7 px-3 text-xs font-semibold rounded-md flex items-center gap-1 cursor-pointer shadow-2xs"
              >
                <Check size={12} />
                <span>Done Editing</span>
              </Button>
            </div>
          </div>

          {/* 1. Question Prompt */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <span>Question Wording / Stem</span>
              <span className="text-destructive">*</span>
            </Label>
            <Textarea
              value={question.question}
              onChange={(e) => onFieldChange("question", e.target.value)}
              placeholder="Enter the question text or clinical problem stem..."
              rows={3}
              className="text-xs resize-y bg-background font-medium leading-relaxed"
            />
          </div>

          {/* 2. Metadata Grid: Type, Difficulty, Subject, Topic */}
          <ExtractedQuestionMetadataEditor
            type={currentType}
            difficulty={currentDifficulty}
            subject={question.categoryName || question.subject || ""}
            topic={currentTopic}
            isCaseStudy={Boolean(question.isCaseStudy)}
            onTypeChange={onTypeChange}
            onDifficultyChange={(val) => onFieldChange("difficulty", val)}
            onSubjectChange={(val) => {
              onFieldChange("subject", val);
              onFieldChange("categoryName", val);
            }}
            onTopicChange={(val) => onFieldChange("topic", val)}
            onCaseStudyChange={(val) => onFieldChange("isCaseStudy", val)}
          />

          {/* 3. Choices & Answer Key Configuration */}
          <ExtractedQuestionChoicesEditor
            index={index}
            type={currentType}
            choices={choices}
            correctAnswer={currentCorrectAnswer}
            onCorrectAnswerChange={(val) => onFieldChange("correctAnswer", val)}
            onChoicesChange={onChoicesChange}
          />

          {/* 4. Feedback / Explanation */}
          <div className="flex flex-col gap-1.5 pt-1 border-t border-border/60">
            <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <HelpCircle size={12} className="text-muted-foreground/70" />
              <span>Explanation / Rationale (Optional)</span>
            </Label>
            <Textarea
              value={question.feedback || ""}
              onChange={(e) => onFieldChange("feedback", e.target.value)}
              placeholder="Explain why this answer is correct (shown to students during rationale review)..."
              rows={2}
              className="text-xs resize-y bg-background font-medium"
            />
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}

import React from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  CheckCircle2,
  FileQuestion,
  FileSpreadsheet,
  Disc,
  CheckSquare2,
  Image as ImageIcon,
  TextCursorInput,
  GripVertical,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Frame } from "@/components/reui/frame";
import {
  Sortable,
  SortableItem,
  SortableItemHandle,
} from "@/components/reui/sortable";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import type { AddQuestionsRowsListProps } from "./types";

function getDifficultyBadge(diff?: string) {
  const d = (diff || "MEDIUM").toUpperCase();
  if (d === "EASY") {
    return <Badge variant="success-light">Easy</Badge>;
  }
  if (d === "HARD") {
    return <Badge variant="destructive-light">Hard</Badge>;
  }
  return <Badge variant="warning-light">Medium</Badge>;
}

function getTypeBadge(type?: string) {
  switch (type) {
    case "TRUE_FALSE":
      return (
        <Badge variant="secondary" className="gap-1 font-medium">
          <CheckCircle2 className="size-3 text-muted-foreground" />
          True / False
        </Badge>
      );
    case "SHORT_ANSWER":
    case "TEXT_INPUT":
      return (
        <Badge variant="secondary" className="gap-1 font-medium">
          <TextCursorInput className="size-3 text-muted-foreground" />
          Short Answer
        </Badge>
      );
    case "MCQ":
    default:
      return (
        <Badge variant="secondary" className="gap-1 font-medium">
          <CheckSquare2 className="size-3 text-muted-foreground" />
          Multiple Choice
        </Badge>
      );
  }
}

function stripFormatting(text: string): string {
  if (!text) return "";
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/[*_~=]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function AddQuestionsRowsList({
  questions,
  onAddQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onReorderQuestions,
  onSwitchToFileImport,
}: AddQuestionsRowsListProps) {
  if (questions.length === 0) {
    return (
      <div className="p-8">
        <Empty className="border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileQuestion className="text-primary" />
            </EmptyMedia>
            <EmptyTitle>No questions in queue yet</EmptyTitle>
            <EmptyDescription>
              Add questions one by one using the detailed editor, or import questions directly from a spreadsheet.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={onAddQuestion}
                className="gap-1.5 cursor-pointer"
              >
                <Plus className="size-3.5" />
                <span>Add Question</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onSwitchToFileImport}
                className="gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="size-3.5 text-primary" />
                <span>Import Spreadsheet</span>
              </Button>
            </div>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const listItems = questions.map((q, index) => {
    const cleanText = stripFormatting(q.question);
    const choicesCount = q.choices?.length ?? q.options?.length ?? 0;

    return (
      <SortableItem key={q.id || `q-${index}`} value={q.id || `q-${index}`} asChild>
        <Frame
          spacing="sm"
          className="group border-border bg-card hover:bg-muted/30 hover:border-border/80 transition-colors text-card-foreground"
        >
          {/* Header row: Grip, Index, Type, Difficulty, Topic & Actions */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <SortableItemHandle className="cursor-grab active:cursor-grabbing p-0.5 text-muted-foreground hover:text-foreground transition-colors">
                <GripVertical className="size-3.5" />
              </SortableItemHandle>
              <Badge variant="outline" className="font-mono font-bold">
                #{index + 1}
              </Badge>
              {(q.categoryName || q.subject) && (
                <Badge variant="outline" className="font-semibold text-primary border-primary/30 bg-primary/5">
                  {q.categoryName || q.subject}
                </Badge>
              )}
              {getTypeBadge(q.questionType)}
              {getDifficultyBadge(q.difficulty)}
              {q.topic && (
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  {q.topic}
                </Badge>
              )}
              {q.isCaseStudy && (
                <Badge
                  variant="outline"
                  className="font-semibold text-amber-700 dark:text-amber-300 border-amber-500/35 bg-amber-500/10 gap-1 text-[11px]"
                >
                  <BookOpen className="size-3 text-amber-600 dark:text-amber-400 stroke-[2.5]" />
                  Case Study
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onEditQuestion(q)}
                className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Edit question in detailed modal"
                aria-label="Edit question"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onDeleteQuestion(q.id)}
                className="size-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                title="Remove question from queue"
                aria-label="Remove question"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          {/* Question Stem Text */}
          <p className="text-xs text-foreground font-medium line-clamp-2 leading-relaxed">
            {cleanText || <span className="text-muted-foreground italic">Untitled question</span>}
          </p>

          {/* Choices / Answers Summary */}
          {q.questionType === "SHORT_ANSWER" || q.type === "SHORT_ANSWER" ? (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Correct Answer:</span>
              <Badge variant="success-light" className="font-mono">
                {q.correctAnswer || q.textCorrectAnswer || "—"}
              </Badge>
            </div>
          ) : q.questionType === "TRUE_FALSE" || q.type === "TRUE_FALSE" ? (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Correct Key:</span>
              <Badge variant="success-light" className="gap-1 font-semibold">
                <Check className="size-2.5 stroke-[3]" />
                {q.correctAnswer || "True"}
              </Badge>
              <span className="text-muted-foreground/60">•</span>
              <span className="text-muted-foreground">Binary Key: True / False</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {q.choices && q.choices.length > 0 ? (
                q.choices.slice(0, 4).map((choice, cIdx) => {
                  const isCorrect = q.correctAnswer
                    .split(",")
                    .map((s) => s.trim())
                    .includes(choice.trim());

                  return isCorrect ? (
                    <Badge key={cIdx} variant="success-light" className="gap-1 font-semibold max-w-[160px] truncate">
                      <Check className="size-2.5 stroke-[3]" />
                      <span className="truncate">{choice}</span>
                    </Badge>
                  ) : (
                    <Badge key={cIdx} variant="outline" className="font-normal text-muted-foreground max-w-[160px] truncate">
                      <span className="truncate">{choice}</span>
                    </Badge>
                  );
                })
              ) : (
                <span className="text-xs text-muted-foreground italic">
                  {choicesCount} options provided
                </span>
              )}
              {q.choices && q.choices.length > 4 && (
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  +{q.choices.length - 4} more
                </Badge>
              )}
            </div>
          )}
        </Frame>
      </SortableItem>
    );
  });

  return (
    <div className="flex flex-col gap-3 p-6 pt-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Questions to Upload ({questions.length})
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddQuestion}
          className="gap-1 font-semibold text-primary border-primary/20 hover:bg-primary/5 hover:border-primary/40 cursor-pointer"
        >
          <Plus className="size-3" />
          <span>Add Question</span>
        </Button>
      </div>

      <ScrollArea className="max-h-[50vh] pr-2">
        {onReorderQuestions ? (
          <Sortable
            value={questions}
            onValueChange={onReorderQuestions}
            getItemValue={(item) => item.id}
          >
            <div className="flex flex-col gap-2.5">{listItems}</div>
          </Sortable>
        ) : (
          <div className="flex flex-col gap-2.5">{listItems}</div>
        )}
      </ScrollArea>

      {/* Add Another Question Dashed Action */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onAddQuestion}
        className="w-full py-4 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 text-xs font-semibold text-muted-foreground hover:text-primary gap-2 transition-colors cursor-pointer"
      >
        <Plus className="size-3.5" />
        <span>Add Another Question</span>
      </Button>
    </div>
  );
}

export default AddQuestionsRowsList;

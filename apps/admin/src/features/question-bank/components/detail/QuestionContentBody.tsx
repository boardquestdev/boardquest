import React from "react";
import { Check, KeyRound, MessageSquareText, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/utils/style";
import { FormattedText } from "@/components/common/FormattedText";
import type { Question } from "@/types/question";

interface QuestionContentBodyProps {
  question: Question;
}

export function QuestionContentBody({ question }: QuestionContentBodyProps) {
  const authorName =
    typeof question?.author === "object"
      ? question?.author?.name
      : question?.author;

  return (
    <div className="space-y-6 font-sans min-w-0">
      {/* Question Wording */}
      <div className="space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <FileText size={12} className="text-primary/70" />
          <span>Question Statement</span>
        </div>
        <div className="pl-3.5 border-l-2 border-primary/60 text-foreground font-medium text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">
          <FormattedText text={question.question || question.text} />
        </div>
      </div>

      {/* Question Image Attachment */}
      {question.imageUrl && (
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Question Image Attachment
          </div>
          <div className="p-2 rounded-md border border-border/70 bg-muted/20 flex items-center justify-center max-h-[300px] overflow-hidden">
            <img
              src={question.imageUrl}
              alt="Question visual"
              className="max-h-[280px] w-auto max-w-full rounded object-contain"
            />
          </div>
        </div>
      )}

      {/* Answer Choices (for MCQ) */}
      {question.type === "MCQ" && question.choices && (
        <div className="space-y-2.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
            <span>Answer Choices</span>
            <span className="text-[10px] font-medium text-muted-foreground">
              {question.choices.length} options
            </span>
          </div>

          <div className="rounded-md border border-border/70 divide-y divide-border/60 overflow-hidden bg-background">
            {question.choices.map((choice: string, idx: number) => {
              const isCorrect =
                choice.toLowerCase().trim() ===
                question.correctAnswer.toLowerCase().trim();
              const choiceLetter = String.fromCharCode(65 + idx);
              const choiceImage = (question.choiceImages || [])[idx];

              return (
                <div
                  key={idx}
                  className={`flex items-start sm:items-center justify-between p-3 px-3.5 transition-colors gap-3 min-w-0 ${
                    isCorrect
                      ? "bg-success/10 dark:bg-success/15 border-l-3 border-l-success"
                      : "hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold mt-0.5 sm:mt-0 ${
                        isCorrect
                          ? "bg-success text-success-foreground shadow-xs font-bold"
                          : "bg-muted text-muted-foreground border border-border/80"
                      }`}
                    >
                      {choiceLetter}
                    </span>
                    <span
                      className={`text-xs break-words min-w-0 flex-1 leading-relaxed ${
                        isCorrect
                          ? "text-foreground font-semibold"
                          : "text-foreground font-normal"
                      }`}
                    >
                      <FormattedText text={choice} />
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                    {choiceImage && (
                      <img
                        src={choiceImage}
                        alt={`Choice ${choiceLetter}`}
                        className="size-8 object-cover rounded border border-border shrink-0"
                      />
                    )}
                    {isCorrect && (
                      <Badge
                        variant="success-light"
                        className="text-[10px] font-bold gap-1 shrink-0 py-0"
                      >
                        <Check size={11} className="stroke-[3]" />
                        Correct Answer
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Answer Display (for True/False or Short Answer) */}
      {question.type !== "MCQ" && (
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Expected Correct Answer
          </div>
          <div className="p-3 px-3.5 rounded-md border border-success/30 bg-success/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-foreground text-xs font-semibold">
              <KeyRound size={14} className="text-success" />
              <span>{question.correctAnswer}</span>
            </div>
            <Badge variant="success-light" className="text-[10px] font-bold uppercase">
              Key
            </Badge>
          </div>
        </div>
      )}

      {/* Question Feedback & Explanation (if provided) */}
      {Boolean(question.feedback && question.feedback.trim()) && (
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <MessageSquareText size={13} className="text-primary" />
            <span>Feedback & Rationale</span>
          </div>
          <div className="p-3.5 rounded-md border border-primary/20 bg-primary/5 text-foreground text-xs leading-relaxed whitespace-pre-wrap">
            <FormattedText text={question.feedback} />
          </div>
        </div>
      )}

      {/* Author Profile and Metadata */}
      <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary border border-primary/20 shrink-0">
            {getInitials(authorName)}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-foreground truncate text-xs">
              {authorName || "Author"}
            </span>
            <span className="text-[10px] text-muted-foreground">
              Author Profile
            </span>
          </div>
        </div>
        <div className="text-right text-[11px] text-muted-foreground shrink-0">
          <span>Created </span>
          <span className="font-semibold text-foreground">
            {new Date(question.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
          <span className="text-muted-foreground/70"> at </span>
          <span className="font-semibold text-foreground">
            {new Date(question.createdAt).toLocaleTimeString(undefined, {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

export default QuestionContentBody;

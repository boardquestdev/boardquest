import React, { useState } from "react";
import {
  FileQuestion,
  Tag,
  BookOpen,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import type { Question } from "@/types/question";
import {
  useQuestionDetail,
  useQuestionComments,
  useQuestionPermissions,
} from "@/features/question-bank";
import { QuestionMetaStrip } from "./detail/QuestionMetaStrip";
import { QuestionContentBody } from "./detail/QuestionContentBody";
import { QuestionDetailActionsBar } from "./detail/QuestionDetailActionsBar";
import QuestionCommentsPanel from "./QuestionCommentsPanel";

export interface ViewQuestionSheetProps {
  questionId?: string | null;
  open: boolean;
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
  initialQuestion?: Question | null;
}

const getStatusBadgeVariant = (status?: string) => {
  switch ((status || "").toUpperCase()) {
    case "APPROVED":
      return "success-light";
    case "PENDING_REVIEW":
      return "warning-light";
    case "PENDING_REVISION":
    case "NEEDS_REVISION":
      return "destructive-light";
    case "DRAFT":
      return "secondary";
    default:
      return "outline";
  }
};

export default function ViewQuestionSheet({
  questionId,
  open,
  onClose,
  onOpenChange,
  initialQuestion,
}: ViewQuestionSheetProps) {
  const [showComments, setShowComments] = useState(false);

  const {
    data: fetchedQuestion,
    isLoading,
    refetch,
  } = useQuestionDetail(questionId || undefined);

  const question = fetchedQuestion || initialQuestion;

  const { data: comments = [] } = useQuestionComments(questionId || undefined);
  const commentsCount =
    comments.length || (question as { _count?: { comments?: number } })?._count?.comments || 0;
  const unresolvedCommentsCount = comments.filter((c) => !c.isResolved).length;

  const { canEdit, canDelete, canApprove, canSubmitForReview } = useQuestionPermissions(question);

  if (!open) return null;

  return (
    <Sheet
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange?.(isOpen);
        if (!isOpen) {
          onClose?.();
        }
      }}
    >
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-lg data-[side=right]:sm:max-w-lg data-[side=right]:md:max-w-lg sm:max-w-lg md:max-w-lg flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground"
      >
        {!question && isLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-28 w-full rounded-md" />
            <Skeleton className="h-48 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        ) : !question ? (
          <div className="p-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <FileQuestion
                    className="size-8 text-muted-foreground/60"
                    aria-hidden="true"
                  />
                </EmptyMedia>
                <EmptyTitle>Question Not Found</EmptyTitle>
                <EmptyDescription>
                  The question could not be loaded or may have been removed.
                </EmptyDescription>
              </EmptyHeader>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="mt-3 cursor-pointer"
              >
                Retry
              </Button>
            </Empty>
          </div>
        ) : (
          <>
            {/* Refined Header */}
            <SheetHeader className="p-4 sm:p-5 border-b border-border bg-muted/20 shrink-0">
              <div className="flex items-center justify-between gap-2 pr-8">
                <SheetTitle className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2 min-w-0">
                  <span className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] font-mono font-bold tracking-wider text-foreground border border-border shrink-0">
                    Q-{question.id.slice(-6).toUpperCase()}
                  </span>
                  <span className="truncate">Question Details</span>
                </SheetTitle>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 min-w-0">
                {question.category?.name && (
                  <Badge
                    variant="outline"
                    className="text-[11px] font-medium tracking-wide flex items-center gap-1 truncate max-w-[200px] py-0 text-foreground"
                  >
                    <Tag size={11} className="shrink-0 text-primary" />
                    <span className="truncate">{question.category.name}</span>
                  </Badge>
                )}
                {question.isCaseStudy && (
                  <Badge
                    variant="warning-light"
                    className="text-[11px] font-bold tracking-wide flex items-center gap-1 shrink-0 py-0"
                  >
                    <BookOpen size={11} className="stroke-[2.5]" />
                    Case Study
                  </Badge>
                )}
                <Badge
                  variant={getStatusBadgeVariant(question.status)}
                  className="text-[10px] font-bold uppercase tracking-wider shrink-0 py-0"
                >
                  {question.status}
                </Badge>
              </div>
              <SheetDescription className="sr-only">
                Full statement, choices, correct answer, feedback, and discussion for question {question.id}
              </SheetDescription>
            </SheetHeader>

            {/* Scrollable Content Canvas */}
            <ScrollArea className="flex-1 min-h-0 bg-background overflow-x-hidden">
              <div className="flex flex-col font-sans min-w-0 max-w-full">
                {/* Question Metadata Strip */}
                <QuestionMetaStrip
                  format={question.type}
                  difficulty={question.difficulty}
                  topic={question.topic}
                  cognitiveLevel={question.cognitiveLevel}
                  isCaseStudy={question.isCaseStudy}
                />

                {/* Question Body Content */}
                <div className="p-4 sm:p-5">
                  <QuestionContentBody question={question} />

                  {/* Discussion & Comments Section */}
                  {showComments && (
                    <div className="pt-6 border-t border-border/60 mt-6 animate-in fade-in duration-200 min-w-0 max-w-full">
                      <QuestionCommentsPanel
                        questionId={question.id}
                        questionStatus={question.status}
                        onClose={() => setShowComments(false)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>

            {/* Sticky Action Footer */}
            <div className="p-3 px-4 sm:px-5 border-t border-border bg-muted/20 shrink-0">
              <QuestionDetailActionsBar
                question={question}
                showComments={showComments}
                onToggleComments={() => setShowComments((prev) => !prev)}
                commentsCount={commentsCount}
                unresolvedCommentsCount={unresolvedCommentsCount}
                canEdit={canEdit}
                canDelete={canDelete}
                canApprove={canApprove}
                canSubmitForReview={canSubmitForReview}
                onOpenComments={() => setShowComments(true)}
                onDeleted={onClose}
                onClose={onClose}
                className="flex flex-wrap items-center justify-between gap-2 w-full min-w-0"
              />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

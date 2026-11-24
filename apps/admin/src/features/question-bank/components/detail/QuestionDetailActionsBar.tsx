import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Edit,
  Trash2,
  MessageSquare,
  CheckCircle2,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { QuestionStatus, type Question } from "@/types/question";
import { openEditQuestion } from "@/store/QuestionBankStore";
import { useQuestionDetailActions } from "../../api/useQuestionDetailActions";

interface QuestionDetailActionsBarProps {
  question: Question;
  showComments: boolean;
  onToggleComments: () => void;
  commentsCount: number;
  unresolvedCommentsCount: number;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
  canSubmitForReview?: boolean;
  onOpenComments?: () => void;
  onDeleted?: () => void;
  onClose?: () => void;
  className?: string;
}

export function QuestionDetailActionsBar({
  question,
  showComments,
  onToggleComments,
  commentsCount,
  unresolvedCommentsCount,
  canEdit,
  canDelete,
  canApprove,
  canSubmitForReview,
  onOpenComments,
  onDeleted,
  onClose,
  className,
}: QuestionDetailActionsBarProps) {
  const navigate = useNavigate();
  const hasUnresolvedComments = unresolvedCommentsCount > 0;

  const isDraft =
    question.status === QuestionStatus.DRAFT ||
    (question.status as string) === "DRAFT";

  const showSubmitDraft = canSubmitForReview ?? isDraft;

  const {
    approveMutation,
    submitRevisionMutation,
    handleSubmitRevisions,
    submitDraftMutation,
    handleSubmitDraft,
    handleDelete,
  } = useQuestionDetailActions({
    question,
    questionId: question.id,
    onOpenComments,
    onDeleted,
  });

  return (
    <div
      className={
        className ??
        "p-3 px-5 border-t border-border bg-muted/30 flex flex-wrap items-center justify-between gap-2.5 rounded-b-xl"
      }
    >
      <Button
        type="button"
        variant="outline"
        onClick={onToggleComments}
        className={`cursor-pointer font-semibold px-3.5 py-1 rounded-md h-8 text-xs flex items-center gap-1.5 transition-all ${
          showComments
            ? "bg-primary text-primary-foreground hover:bg-primary/90 border-primary shadow-xs"
            : "border-border bg-background text-foreground hover:bg-muted"
        }`}
      >
        <MessageSquare size={13} />
        <span>Comments</span>
        <span
          className={`px-1.5 py-0.2 rounded-full text-[9px] font-extrabold ${
            showComments
              ? "bg-white/20 text-white"
              : "bg-primary/10 text-primary"
          }`}
        >
          {commentsCount}
        </span>
      </Button>

      <div className="flex items-center gap-2">
        {canDelete && (
          <Button
            type="button"
            variant="destructive-outline"
            onClick={handleDelete}
            className="cursor-pointer font-semibold px-3.5 py-1 rounded-md h-8 text-xs flex items-center gap-1.5"
          >
            <Trash2 size={13} />
            Delete
          </Button>
        )}

        {canEdit && (
          <Button
            type="button"
            variant={isDraft ? "outline" : "default"}
            onClick={() => {
              onClose?.();
              openEditQuestion(question);
            }}
            className="cursor-pointer font-semibold px-4 py-1 rounded-md h-8 text-xs flex items-center gap-1.5"
          >
            <Edit size={13} />
            Edit
          </Button>
        )}

        {showSubmitDraft && (
          <Button
            type="button"
            variant="default"
            onClick={handleSubmitDraft}
            disabled={submitDraftMutation.isPending}
            className="font-semibold px-4 py-1 rounded-md h-8 text-xs flex items-center gap-1.5 cursor-pointer bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xs"
          >
            {submitDraftMutation.isPending ? (
              <Spinner size="sm" variant="current" />
            ) : (
              <>
                <Send size={13} />
                Submit for Review
              </>
            )}
          </Button>
        )}

        {question.status === QuestionStatus.PENDING_REVIEW && canApprove && (
          <Button
            type="button"
            variant="success"
            onClick={() => approveMutation.mutate()}
            disabled={approveMutation.isPending}
            className="font-semibold px-4 py-1 rounded-md h-8 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            {approveMutation.isPending ? (
              <Spinner size="sm" variant="current" />
            ) : (
              <>
                <CheckCircle2 size={13} />
                Approve
              </>
            )}
          </Button>
        )}

        {(question.status === QuestionStatus.PENDING_REVISION ||
          (question.status as string) === "NEEDS_REVISION") && (
          <Button
            type="button"
            variant="warning"
            onClick={() => handleSubmitRevisions(unresolvedCommentsCount)}
            disabled={submitRevisionMutation.isPending}
            className={`font-semibold px-4 py-1 rounded-md h-8 text-xs flex items-center gap-1.5 cursor-pointer transition-all ${
              hasUnresolvedComments ? "opacity-75" : ""
            }`}
            title={
              hasUnresolvedComments
                ? `Cannot resubmit while there are ${unresolvedCommentsCount} unresolved comment(s)`
                : "Submit Revisions"
            }
          >
            {submitRevisionMutation.isPending ? (
              <Spinner size="sm" variant="current" />
            ) : (
              <>
                <Send size={13} />
                Submit Revisions
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

export default QuestionDetailActionsBar;

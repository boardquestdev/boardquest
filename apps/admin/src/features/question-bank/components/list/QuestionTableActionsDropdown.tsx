import React from "react";
import { MoreHorizontal, Eye, Pencil, Trash2, Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserRole, QuestionStatus, type Question } from "@/types/question";

interface QuestionTableActionsDropdownProps {
  question: Question;
  currentUserId?: string;
  currentUserRole?: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onParaphrase?: () => void;
  onSubmitForReview?: () => void;
}

export function QuestionTableActionsDropdown({
  question,
  currentUserId,
  currentUserRole,
  onView,
  onEdit,
  onDelete,
  onParaphrase,
  onSubmitForReview,
}: QuestionTableActionsDropdownProps) {
  const authorId =
    typeof question.author === "object"
      ? (question.author as any)?.id
      : question.authorId;
  const isAuthor = authorId === currentUserId;
  const r = String(currentUserRole || "").toUpperCase();
  const isLeadOrAdmin =
    r === "SUPERADMIN" ||
    r === "DEAN" ||
    r === "TEAMLEAD" ||
    currentUserRole === UserRole.SUPERADMIN ||
    currentUserRole === UserRole.DEAN ||
    currentUserRole === UserRole.TEAMLEAD;
  const isTeacher = r === "TEACHER" || currentUserRole === UserRole.TEACHER;

  const isDraft =
    question.status === QuestionStatus.DRAFT ||
    (question.status as string) === "DRAFT";

  const canEdit =
    isLeadOrAdmin ||
    (isTeacher && isAuthor && question.status !== QuestionStatus.APPROVED);
  const canDelete =
    isLeadOrAdmin ||
    (isTeacher && isAuthor && question.status !== QuestionStatus.APPROVED);
  const canSubmitDraft = isDraft && (isLeadOrAdmin || (isTeacher && isAuthor));

  return (
    <div className="flex items-center justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Question actions"
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 text-xs font-sans">
          <DropdownMenuItem
            onClick={onView}
            className="cursor-pointer gap-2 text-xs"
          >
            <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>View details</span>
          </DropdownMenuItem>

          {canSubmitDraft && onSubmitForReview && (
            <DropdownMenuItem
              onClick={onSubmitForReview}
              className="cursor-pointer gap-2 text-xs text-primary focus:text-primary font-medium"
            >
              <Send className="size-3.5 text-primary" aria-hidden="true" />
              <span>Submit for review</span>
            </DropdownMenuItem>
          )}

          {canEdit && onEdit && (
            <DropdownMenuItem
              onClick={onEdit}
              className="cursor-pointer gap-2 text-xs"
            >
              <Pencil className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Edit question</span>
            </DropdownMenuItem>
          )}

          {isLeadOrAdmin && onParaphrase && (
            <DropdownMenuItem
              onClick={onParaphrase}
              className="cursor-pointer gap-2 text-xs"
            >
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              <span>Paraphrase with AI</span>
            </DropdownMenuItem>
          )}

          {canDelete && onDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="cursor-pointer gap-2 text-xs text-destructive focus:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span>Delete question</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default QuestionTableActionsDropdown;

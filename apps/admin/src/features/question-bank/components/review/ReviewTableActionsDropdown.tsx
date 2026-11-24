import React from "react";
import { MoreHorizontal, Eye, Pencil, Trash2, CheckCircle2, Columns2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserRole, QuestionStatus, type Question } from "@/types/question";

interface ReviewTableActionsDropdownProps {
  question: Question;
  currentUserId?: string;
  currentUserRole?: string;
  onView?: () => void;
  onOpenDesk?: () => void;
  onQuickApprove?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  isApproving?: boolean;
}

export function ReviewTableActionsDropdown({
  question,
  currentUserId,
  currentUserRole,
  onView,
  onOpenDesk,
  onQuickApprove,
  onEdit,
  onDelete,
  isApproving = false,
}: ReviewTableActionsDropdownProps) {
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

  const canEdit =
    isLeadOrAdmin ||
    (isTeacher && isAuthor && question.status !== QuestionStatus.APPROVED);
  const canDelete =
    isLeadOrAdmin ||
    (isTeacher && isAuthor && question.status !== QuestionStatus.APPROVED);

  return (
    <div className="flex items-center justify-end font-sans">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Review actions"
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 text-xs font-sans">
          {onOpenDesk && (
            <DropdownMenuItem
              onClick={onOpenDesk}
              className="cursor-pointer gap-2 text-xs"
            >
              <Columns2 className="size-3.5 text-primary" aria-hidden="true" />
              <span>Review question</span>
            </DropdownMenuItem>
          )}

          {onView && (
            <DropdownMenuItem
              onClick={onView}
              className="cursor-pointer gap-2 text-xs"
            >
              <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>View details</span>
            </DropdownMenuItem>
          )}

          {isLeadOrAdmin && onQuickApprove && (
            <DropdownMenuItem
              onClick={onQuickApprove}
              disabled={isApproving}
              className="cursor-pointer gap-2 text-xs text-emerald-600 dark:text-emerald-400 focus:text-emerald-600"
            >
              <CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden="true" />
              <span>Quick Approve</span>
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

export default ReviewTableActionsDropdown;

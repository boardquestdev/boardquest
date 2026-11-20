import React from "react";
import { MoreHorizontal, Eye, Pencil, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserRole, QuestionStatus } from "@/types/question";
import type { SubjectQuestionsActionsDropdownProps } from "./types";

export function SubjectQuestionsActionsDropdown({
  question,
  currentUserId,
  currentUserRole,
  onView,
  onEdit,
  onDelete,
  onParaphrase,
}: SubjectQuestionsActionsDropdownProps) {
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
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            onClick={onView}
            className="cursor-pointer gap-2"
          >
            <Eye className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>View details</span>
          </DropdownMenuItem>

          {canEdit && onEdit && (
            <DropdownMenuItem
              onClick={onEdit}
              className="cursor-pointer gap-2"
            >
              <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
              <span>Edit question</span>
            </DropdownMenuItem>
          )}

          {isLeadOrAdmin && onParaphrase && (
            <DropdownMenuItem
              onClick={onParaphrase}
              className="cursor-pointer gap-2"
            >
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              <span>Paraphrase</span>
            </DropdownMenuItem>
          )}

          {canDelete && onDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                <span>Delete question</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

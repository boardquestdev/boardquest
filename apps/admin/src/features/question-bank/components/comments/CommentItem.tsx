import { Clock, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/utils/style";
import type { QuestionComment } from "../../api/useQuestionComments";

interface CommentItemProps {
  comment: QuestionComment;
  currentUserId?: string;
  currentUserRole?: string;
  onToggleResolve: (commentId: string, isResolved: boolean) => void;
  onDelete: (commentId: string) => void;
  isResolvePending?: boolean;
  isDeletePending?: boolean;
}

const getRoleBadgeVariant = (role: string | number) => {
  switch (String(role)?.toUpperCase()) {
    case "SUPERADMIN":
    case "DEAN":
      return "destructive-light";
    case "TEAMLEAD":
      return "warning-light";
    case "TEACHER":
      return "success-light";
    default:
      return "outline";
  }
};

export default function CommentItem({
  comment,
  currentUserId,
  currentUserRole,
  onToggleResolve,
  onDelete,
  isResolvePending = false,
  isDeletePending = false,
}: CommentItemProps) {
  const authorName = comment.author?.name || "Educator";
  const authorRole = comment.author?.role || "USER";
  const isMine = comment.authorId === currentUserId;
  const isResolved = Boolean(comment.isResolved);

  const curRoleStr = String(currentUserRole || "").toUpperCase();
  const canDelete = Boolean(
    currentUserId &&
      (comment.authorId === currentUserId ||
        ["SUPERADMIN", "DEAN", "TEAMLEAD"].includes(curRoleStr))
  );

  return (
    <div
      className={`py-3.5 flex flex-col gap-2 transition-colors ${
        isResolved
          ? "bg-success/5 -mx-2 px-2.5 rounded-lg border-l-2 border-l-success"
          : isMine
          ? "bg-muted/15 -mx-2 px-2.5 rounded-lg"
          : ""
      }`}
    >
      {/* Author & Action Bar */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Avatar + Author Info */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary border border-primary/20 shrink-0">
            {getInitials(authorName)}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-foreground truncate max-w-[140px]" title={authorName}>
                {authorName}
              </span>
              <Badge
                variant={getRoleBadgeVariant(authorRole)}
                className="text-[9px] font-bold uppercase tracking-wider py-0 px-1.5 shrink-0"
              >
                {authorRole}
              </Badge>
            </div>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock size={10} className="shrink-0" />
              {new Date(comment.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              •{" "}
              {new Date(comment.createdAt).toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>

        {/* Right: Resolution Toggle Button & Delete */}
        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            variant={isResolved ? "outline" : "ghost"}
            size="sm"
            onClick={() => onToggleResolve(comment.id, !isResolved)}
            disabled={isResolvePending}
            title={isResolved ? "Mark comment as unresolved" : "Mark comment as resolved"}
            className={`h-6 px-2 text-[10px] rounded gap-1 cursor-pointer transition-colors ${
              isResolved
                ? "bg-success/15 text-success border-success/30 hover:bg-success/20 font-semibold"
                : "text-muted-foreground hover:text-success hover:bg-success/10"
            }`}
          >
            <CheckCircle2 size={11} className={isResolved ? "stroke-[2.5]" : ""} />
            <span>{isResolved ? "Resolved" : "Resolve"}</span>
          </Button>

          {canDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDelete(comment.id)}
              disabled={isDeletePending}
              className="size-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded cursor-pointer transition-colors"
              title="Delete comment"
            >
              <Trash2 size={12} />
            </Button>
          )}
        </div>
      </div>

      {/* Comment Body */}
      <div className="pl-9">
        <p className={`text-xs leading-relaxed whitespace-pre-wrap ${
          isResolved ? "text-muted-foreground font-normal" : "text-foreground font-normal"
        }`}>
          {comment.content}
        </p>
      </div>
    </div>
  );
}

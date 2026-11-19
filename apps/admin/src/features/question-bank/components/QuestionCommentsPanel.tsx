import { useState } from "react";
import { MessageSquare, X, AlertCircle, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import useAuth from "@/hooks/useAuth";
import { 
  useQuestionComments, 
  useAddQuestionComment, 
  useDeleteQuestionComment,
  useToggleResolveComment,
} from "../api/useQuestionComments";
import { useQuestionDetail } from "../api/useQuestionBank";
import UnresolvedCommentsWarningBanner from "./comments/UnresolvedCommentsWarningBanner";
import CommentInputForm from "./comments/CommentInputForm";
import CommentFilterToolbar from "./comments/CommentFilterToolbar";
import CommentItem from "./comments/CommentItem";

interface QuestionCommentsPanelProps {
  questionId: string;
  questionStatus?: string;
  onClose?: () => void;
  onOpenShortcuts?: () => void;
  headerRight?: React.ReactNode;
  className?: string;
}

export default function QuestionCommentsPanel({
  questionId,
  questionStatus,
  onClose,
  onOpenShortcuts,
  headerRight,
  className = "",
}: QuestionCommentsPanelProps) {
  const { auth } = useAuth();
  const currentUser = auth?.data?.user || auth?.user;
  const currentUserId = currentUser?.id;
  const currentUserRole = currentUser?.role;
  const normRole = String(currentUserRole || "").toUpperCase();
  const isReviewer = ["SUPERADMIN", "DEAN", "TEAMLEAD"].includes(normRole);

  const [commentFilter, setCommentFilter] = useState<"ALL" | "OPEN" | "RESOLVED">("ALL");
  const [visibleCount, setVisibleCount] = useState(5);

  const { data: comments = [], isLoading } = useQuestionComments(questionId);
  const { data: detailData } = useQuestionDetail(questionId);
  const activeStatus = questionStatus || detailData?.status;
  const isApproved = activeStatus === "APPROVED";
  const addCommentMutation = useAddQuestionComment(questionId);
  const deleteCommentMutation = useDeleteQuestionComment(questionId);
  const toggleResolveMutation = useToggleResolveComment(questionId);

  const unresolvedCount = comments.filter((c) => !c.isResolved).length;
  const resolvedCount = comments.filter((c) => c.isResolved).length;

  const filteredComments = comments.filter((comment) => {
    if (commentFilter === "OPEN") return !comment.isResolved;
    if (commentFilter === "RESOLVED") return comment.isResolved;
    return true;
  });

  const visibleComments = filteredComments.slice(0, visibleCount);
  const hasMoreComments = filteredComments.length > visibleCount;
  const remainingCommentsCount = filteredComments.length - visibleCount;

  return (
    <div className={`flex flex-col gap-4 font-sans ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/60">
        <div className="flex items-center gap-2 min-w-0">
          <div className="size-7 rounded-md bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <MessageSquare size={14} />
          </div>
          <h3 className="text-xs font-bold text-foreground flex items-center gap-2 tracking-tight truncate">
            <span>Discussion & Comments</span>
            <Badge variant="outline" className="text-[10px] font-bold py-0">
              {comments.length}
            </Badge>
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerRight}

          {onOpenShortcuts && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenShortcuts}
              className="h-7 px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
              title="View keyboard shortcuts"
            >
              <Keyboard size={12} className="text-primary" />
              <span>Shortcuts</span>
              <kbd className="px-1 py-0.2 bg-muted text-[9px] font-mono rounded border border-border">
                ?
              </kbd>
            </Button>
          )}

          {onClose && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="size-7 rounded-full hover:bg-muted text-muted-foreground cursor-pointer"
            >
              <X size={14} />
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col gap-4">
        {/* Unresolved Comments Warning Banner */}
        <UnresolvedCommentsWarningBanner unresolvedCount={unresolvedCount} />

        {/* Reopen notice for approved questions commented by a reviewer */}
        {isApproved && isReviewer && (
          <div className="p-2.5 px-3 rounded-md bg-warning/10 border border-warning/30 flex items-start gap-2 text-xs text-foreground leading-snug">
            <AlertCircle size={14} className="shrink-0 text-warning mt-0.5" />
            <span>
              Posting a reviewer comment will reopen this approved question and return it to the <strong>Review Questions</strong> desk for revision.
            </span>
          </div>
        )}

        {/* Comment Input Form */}
        <CommentInputForm
          onSubmit={async (content) => {
            await addCommentMutation.mutateAsync(content);
          }}
          isPending={addCommentMutation.isPending}
        />

        {/* Comments Filter Dropdown & Meta */}
        <CommentFilterToolbar
          filter={commentFilter}
          onFilterChange={(newFilter) => {
            setCommentFilter(newFilter);
            setVisibleCount(5);
          }}
          totalCount={comments.length}
          unresolvedCount={unresolvedCount}
          resolvedCount={resolvedCount}
          showingCount={visibleComments.length}
          filteredCount={filteredComments.length}
        />

        {/* Comments Stream / Feed */}
        <div className="flex flex-col divide-y divide-border/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Spinner size="md" variant="default" />
            </div>
          ) : filteredComments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center bg-muted/10 rounded-md p-6">
              <MessageSquare size={28} className="text-muted-foreground/40 mb-2" />
              <h4 className="text-xs font-semibold text-foreground">
                {commentFilter === "OPEN"
                  ? "No open comments"
                  : commentFilter === "RESOLVED"
                  ? "No resolved comments"
                  : "No comments yet"}
              </h4>
              <p className="text-[11px] text-muted-foreground mt-1 max-w-sm">
                {commentFilter === "OPEN"
                  ? "All comments for this question have been resolved!"
                  : commentFilter === "RESOLVED"
                  ? "Resolved comments will be archived here for audit trail history."
                  : "Be the first to share notes, questions, or revision remarks on this item."}
              </p>
            </div>
          ) : (
            <>
              {visibleComments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  currentUserId={currentUserId}
                  currentUserRole={currentUserRole}
                  onToggleResolve={(commentId, isResolved) =>
                    toggleResolveMutation.mutate({ commentId, isResolved })
                  }
                  onDelete={(commentId) => deleteCommentMutation.mutate(commentId)}
                  isResolvePending={toggleResolveMutation.isPending}
                  isDeletePending={deleteCommentMutation.isPending}
                />
              ))}

              {/* View More Comments Button */}
              {hasMoreComments && (
                <div className="pt-3 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setVisibleCount((prev) => prev + 5)}
                    className="w-full h-8 text-xs font-medium cursor-pointer"
                  >
                    View More Comments ({remainingCommentsCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

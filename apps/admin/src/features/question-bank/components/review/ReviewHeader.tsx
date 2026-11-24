import React from "react";
import { CheckSquare, CheckCircle2, Columns2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import useRoleFlags from "@/hooks/useRoleFlags";
import type { PendingReviewAuthor } from "../../api/useQuestionBank";

interface ReviewHeaderProps {
  selectedAuthor?: PendingReviewAuthor;
  totalPendingAcrossAuthors: number;
  onApproveAllForAuthor: () => void;
  isApproving?: boolean;
  onOpenReviewDesk?: () => void;
  hasQuestions?: boolean;
}

export function ReviewHeader({
  selectedAuthor,
  totalPendingAcrossAuthors,
  onApproveAllForAuthor,
  isApproving = false,
  onOpenReviewDesk,
  hasQuestions = true,
}: ReviewHeaderProps) {
  const { isStaff } = useRoleFlags();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-sans pb-1">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <CheckSquare className="size-5 text-primary" aria-hidden="true" />
          Review Questions
          {totalPendingAcrossAuthors > 0 && (
            <Badge variant="secondary" className="font-mono text-xs tabular-nums">
              {totalPendingAcrossAuthors} awaiting
            </Badge>
          )}
        </h1>
        <p className="text-xs text-muted-foreground">
          {selectedAuthor
            ? `Reviewing submitted questions from ${selectedAuthor.name} (${selectedAuthor.role}).`
            : "Review, evaluate, and approve questions submitted by faculty members."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
        {onOpenReviewDesk && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onOpenReviewDesk}
            disabled={!hasQuestions}
            className="h-8 px-3 text-xs font-semibold rounded-md gap-1.5 cursor-pointer shadow-xs border-border bg-card hover:bg-muted text-foreground"
          >
            <Columns2 className="size-3.5 text-primary" aria-hidden="true" />
            <span>Review Desk</span>
          </Button>
        )}

        {/* Bulk Approve All For Selected Author */}
        {selectedAuthor && isStaff && (
          <Button
            type="button"
            size="sm"
            onClick={onApproveAllForAuthor}
            disabled={isApproving}
            className="h-8 px-3 text-xs font-semibold rounded-md gap-1.5 cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            <span>Approve All for Author ({selectedAuthor.pendingCount})</span>
          </Button>
        )}
      </div>
    </div>
  );
}

export default ReviewHeader;

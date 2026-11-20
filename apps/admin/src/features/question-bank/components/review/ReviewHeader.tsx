import React from "react";
import { CheckSquare, CheckCircle2, Columns2, LayoutList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import useRoleFlags from "@/hooks/useRoleFlags";
import type { PendingReviewAuthor } from "../../api/useQuestionBank";

interface ReviewHeaderProps {
  selectedAuthor?: PendingReviewAuthor;
  totalPendingAcrossAuthors: number;
  onApproveAllForAuthor: () => void;
  isApproving?: boolean;
  viewMode: "table" | "workspace";
  onViewModeChange: (mode: "table" | "workspace") => void;
  hasQuestions: boolean;
}

export function ReviewHeader({
  selectedAuthor,
  totalPendingAcrossAuthors,
  onApproveAllForAuthor,
  isApproving = false,
  viewMode,
  onViewModeChange,
  hasQuestions,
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

        {/* View Mode Switcher Toggle: Table vs Review Desk Workspace */}
        <div className="flex items-center p-0.5 rounded-md bg-muted/60 border border-border shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onViewModeChange("table")}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs transition-colors cursor-pointer ${
              viewMode === "table"
                ? "bg-card text-foreground shadow-2xs font-bold hover:bg-card"
                : "text-muted-foreground hover:text-foreground font-medium"
            }`}
            title="Show Questions Table"
          >
            <LayoutList size={13} />
            <span>Table</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onViewModeChange("workspace")}
            disabled={!hasQuestions}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs transition-colors cursor-pointer disabled:opacity-40 ${
              viewMode === "workspace"
                ? "bg-card text-foreground shadow-2xs font-bold hover:bg-card"
                : "text-muted-foreground hover:text-foreground font-medium"
            }`}
            title="Show Review Workspace Desk"
          >
            <Columns2 size={13} />
            <span>Review Desk</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ReviewHeader;

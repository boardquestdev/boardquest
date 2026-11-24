import {
  Trash2,
  X,
  CheckCircle2,
  Sparkles,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface UnifiedToolbarProps {
  totalCount?: number;
  selectedCount: number;
  canManageBulk: boolean;
  itemsPerPage?: number;
  onItemsPerPageChange?: (val: number) => void;
  onApprove?: () => void;
  onSubmitForReview?: () => void;
  onDelete: () => void;
  onClear: () => void;
  isApprovePending?: boolean;
  isSubmitPending?: boolean;
  isDeletePending: boolean;
  isBankView?: boolean;
  onParaphrase?: () => void;
}

export default function BulkActionsToolbar({
  selectedCount,
  canManageBulk,
  onApprove,
  onSubmitForReview,
  onDelete,
  onClear,
  isApprovePending,
  isSubmitPending,
  isDeletePending,
  isBankView = false,
  onParaphrase,
}: UnifiedToolbarProps) {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between w-full border-b border-border bg-muted/40 px-4 py-3 gap-3 transition-all duration-200 font-sans">
      {/* Left side: Selection info */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1 rounded-full text-xs font-semibold animate-in fade-in duration-150">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {selectedCount}
          </span>
          <span className="text-primary font-semibold">
            {selectedCount === 1
              ? "1 question selected"
              : `${selectedCount} questions selected`}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClear}
            className="ml-1 h-auto p-0 flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-transparent transition-colors cursor-pointer"
            title="Clear selection"
          >
            <X size={12} />
            Clear
          </Button>
        </div>
      </div>

      {/* Right side: Action buttons */}
      <div className="flex flex-wrap items-center gap-2.5" data-shimmer-ignore>
        <div className="flex items-center gap-2 animate-in fade-in duration-150">
          {onParaphrase && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onParaphrase}
              className={`h-auto inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                selectedCount > 5
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                  : "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20"
              }`}
              title={
                selectedCount > 5
                  ? `Bulk paraphrase is limited to 5 questions per batch (currently ${selectedCount} selected)`
                  : "Paraphrase selected questions with AI (up to 5 questions)"
              }
            >
              <Sparkles size={13} />
              <span>Paraphrase</span>
              {selectedCount > 5 && (
                <span className="text-[10px] font-bold bg-amber-500/20 border border-amber-500/30 px-1.5 py-0.5 rounded-full">
                  Max 5
                </span>
              )}
            </Button>
          )}

          {onSubmitForReview && (
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={onSubmitForReview}
              disabled={isSubmitPending}
              className="h-auto inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50 shadow-2xs"
            >
              <Send size={13} />
              <span>Submit for Review</span>
            </Button>
          )}

          {canManageBulk && onApprove && !isBankView && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onApprove}
              disabled={isApprovePending}
              className="h-auto inline-flex items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-600/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 size={13} />
              Approve
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDelete}
            disabled={isDeletePending}
            className="h-auto inline-flex items-center gap-1.5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <Trash2 size={13} />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

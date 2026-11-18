import { AlertCircle } from "lucide-react";

interface UnresolvedCommentsWarningBannerProps {
  unresolvedCount: number;
}

export default function UnresolvedCommentsWarningBanner({
  unresolvedCount,
}: UnresolvedCommentsWarningBannerProps) {
  if (unresolvedCount <= 0) return null;

  return (
    <div className="p-3 px-3.5 bg-warning/10 border border-warning/30 rounded-lg flex items-start gap-2.5 text-xs text-foreground">
      <AlertCircle size={15} className="shrink-0 text-warning mt-0.5" />
      <span className="leading-relaxed">
        <strong className="font-semibold text-warning-foreground dark:text-warning">
          {unresolvedCount} unresolved comment{unresolvedCount !== 1 ? "s" : ""} remaining.
        </strong>{" "}
        All comments must be resolved before this question can be resubmitted for review.
      </span>
    </div>
  );
}

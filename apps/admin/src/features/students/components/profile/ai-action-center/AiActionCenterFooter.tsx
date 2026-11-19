import { ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AiActionCenterFooterProps {
  currentReadiness?: number;
  projectedReadiness?: number;
  onAssignGuidance?: () => void;
  onOpenScorecard?: () => void;
}

export function AiActionCenterFooter({
  currentReadiness = 0,
  projectedReadiness = 84,
  onAssignGuidance,
  onOpenScorecard,
}: AiActionCenterFooterProps) {
  const growth = Math.max(15, projectedReadiness - currentReadiness);
  const baselinePass = currentReadiness > 0 ? Math.round(currentReadiness * 0.7) : 0;

  return (
    <>
      {/* Expected Overall Outcome Banner */}
      <div className="p-2.5 rounded-md bg-muted/40 border border-border/60 space-y-0.5 mt-2">
        <div className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
          <span>Projected Readiness Growth</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-black">
            +{growth}% Expected
          </span>
        </div>
        <div className="text-xs font-bold text-foreground">
          Passing Probability:{" "}
          <span className="text-emerald-600 dark:text-emerald-400">
            {baselinePass}% &rarr; {projectedReadiness}%
          </span>{" "}
          upon addressing top 2 gaps.
        </div>
      </div>

      {/* Quick Action Footer Buttons */}
      <div className="flex items-center justify-between pt-1 gap-2">
        <Button
          variant="ghost"
          size="xs"
          type="button"
          onClick={onOpenScorecard}
          className="h-auto p-0 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-0.5 cursor-pointer hover:bg-transparent"
        >
          <span>View Full Scorecard</span>
          <ChevronRight size={12} />
        </Button>
        <Button
          size="sm"
          onClick={onAssignGuidance}
          className="h-7 px-3 text-[11px] font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-md cursor-pointer flex items-center gap-1 shadow-2xs"
        >
          <span>Assign Guidance</span>
          <ArrowRight size={12} />
        </Button>
      </div>
    </>
  );
}

export default AiActionCenterFooter;

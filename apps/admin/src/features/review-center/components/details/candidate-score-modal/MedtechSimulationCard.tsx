import { Award } from "lucide-react";
import { Badge } from "@/components/reui/badge";

interface MedtechSimulationCardProps {
  simulation?: {
    gwa?: number | null;
    generalWeightedAverage?: number | null;
    passed?: boolean;
    conditionFailed?: boolean;
    remarks?: string;
    failedSubjects?: string[];
    belowThresholdSubjects?: string[];
  } | null;
}

export default function MedtechSimulationCard({
  simulation,
}: MedtechSimulationCardProps) {
  if (!simulation) return null;

  const gwa = simulation.gwa ?? simulation.generalWeightedAverage ?? 0;
  const passed = Boolean(simulation.passed);
  const conditionFailed = Boolean(simulation.conditionFailed);
  const failedSubjects = simulation.failedSubjects || [];

  return (
    <div className="p-4 rounded-md border border-border bg-card shadow-2xs">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Award className="size-5 text-primary shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h4 className="text-xs font-bold uppercase tracking-wide text-foreground truncate">
              Simulated PRC MedTech Licensure Rating
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Official PRC Board Exam Weights (20/20/20/20/10/10)
            </p>
          </div>
        </div>
        <Badge
          variant={passed ? "success-light" : "warning-light"}
          className="font-bold text-xs uppercase"
        >
          {passed ? "PASSED (Rating >= 75%)" : "CONDITION / NEEDS REVIEW"}
        </Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-border/50">
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground">
            General Weighted Avg (GWA)
          </span>
          <div className="text-xl font-bold text-foreground tabular-nums">
            {gwa > 0 ? `${gwa.toFixed(1)}%` : "N/A"}
          </div>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground">
            Passing Criteria (75%)
          </span>
          <div className="text-xs font-semibold text-foreground mt-0.5">
            {gwa >= 75 ? (
              <Badge variant="success-light">Met Standard</Badge>
            ) : (
              <Badge variant="warning-light">Below 75% Cutoff</Badge>
            )}
          </div>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-muted-foreground">
            Condition Rule (No subj &lt; 50%)
          </span>
          <div className="text-xs font-semibold text-foreground mt-0.5">
            {!conditionFailed ? (
              <Badge variant="success-light">All &ge; 50%</Badge>
            ) : (
              <Badge variant="destructive-light">
                Failed: {failedSubjects.join(", ")}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

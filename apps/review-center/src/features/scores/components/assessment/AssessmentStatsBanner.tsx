import { StatCard } from "@/components/custom/cards";
import type { Assessment } from "../../types";

interface AssessmentStatsBannerProps {
  assessment: Assessment;
  enrolledCount: number;
}

export function AssessmentStatsBanner({
  assessment,
  enrolledCount,
}: AssessmentStatsBannerProps) {
  const scoredCount = (assessment.passCount || 0) + (assessment.failCount || 0);
  const passRate =
    scoredCount > 0 ? ((assessment.passCount || 0) / scoredCount) * 100 : null;
  const isPassing = passRate !== null && passRate >= (assessment.passingRate || 75);

  const meanPassing =
    assessment.meanScore !== null &&
    assessment.meanScore !== undefined &&
    assessment.maxScore > 0
      ? (assessment.meanScore / assessment.maxScore) * 100 >= (assessment.passingRate || 75)
      : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Enrolled / Scored */}
      <StatCard
        title="Enrolled / Scored"
        value={scoredCount}
        unit={enrolledCount > 0 ? `/ ${enrolledCount}` : undefined}
        trend={enrolledCount > 0 && scoredCount > 0 ? "up" : undefined}
        trendValue={
          enrolledCount > 0
            ? `${Math.round((scoredCount / enrolledCount) * 100)}%`
            : "0%"
        }
        badgeVariant={
          enrolledCount > 0 && scoredCount === enrolledCount
            ? "success"
            : "info"
        }
        footerLabel="Roster Turnout"
        footerValue={
          enrolledCount > 0
            ? `${Math.round((scoredCount / enrolledCount) * 100)}% roster recorded`
            : "No students enrolled"
        }
      />

      {/* Card 2: Assessment Mean */}
      <StatCard
        title="Assessment Mean (μ)"
        value={
          assessment.meanScore !== null &&
          assessment.meanScore !== undefined
            ? assessment.meanScore.toFixed(1)
            : "—"
        }
        unit={
          assessment.meanScore !== null &&
          assessment.meanScore !== undefined
            ? `pts / ${assessment.maxScore}`
            : undefined
        }
        trend={
          meanPassing !== null
            ? meanPassing
              ? "up"
              : "down"
            : undefined
        }
        trendValue={
          meanPassing !== null
            ? meanPassing
              ? "Passing"
              : "Below Target"
            : undefined
        }
        badgeVariant={
          meanPassing !== null
            ? meanPassing
              ? "success"
              : "warning"
            : "neutral"
        }
        footerLabel="Cohort Average"
        footerValue="Average score on test"
      />

      {/* Card 3: Median Score */}
      <StatCard
        title="Median Score"
        value={
          assessment.medianScore !== null &&
          assessment.medianScore !== undefined
            ? assessment.medianScore.toFixed(1)
            : "—"
        }
        unit={
          assessment.medianScore !== null &&
          assessment.medianScore !== undefined
            ? `pts / ${assessment.maxScore}`
            : undefined
        }
        trendValue={
          assessment.medianScore !== null &&
          assessment.medianScore !== undefined
            ? "50th %ile"
            : undefined
        }
        badgeVariant="neutral"
        footerLabel="Benchmark"
        footerValue="50th percentile midpoint"
      />

      {/* Card 4: Passing Rate */}
      <StatCard
        title={`Passing Rate (≥ ${assessment.passingRate}%)`}
        value={passRate !== null ? `${passRate.toFixed(1)}%` : "—"}
        trend={
          passRate !== null
            ? isPassing
              ? "up"
              : "down"
            : undefined
        }
        trendValue={
          passRate !== null
            ? isPassing
              ? "PRC Qualified"
              : "Intervention"
            : "Standby"
        }
        badgeVariant={
          passRate !== null
            ? isPassing
              ? "success"
              : "danger"
            : "neutral"
        }
        footerLabel="Tally Breakdown"
        footerValue={
          scoredCount > 0
            ? `${assessment.passCount || 0} Passed • ${assessment.failCount || 0} Failed`
            : "No scores recorded"
        }
      />
    </div>
  );
}

export default AssessmentStatsBanner;


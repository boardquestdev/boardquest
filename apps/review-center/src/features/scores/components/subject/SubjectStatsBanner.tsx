import { StatCard } from "@/components/custom/cards";
import type { SubjectAggregateStats } from "./types";

interface SubjectStatsBannerProps {
  stats: SubjectAggregateStats;
}

export function SubjectStatsBanner({ stats }: SubjectStatsBannerProps) {
  const totalPassed = stats.totalPassed || 0;
  const totalFailed = stats.totalFailed || 0;
  const totalScored = totalPassed + totalFailed;
  const isPassing = stats.passRate !== null && stats.passRate >= 75;
  const numericMean = stats.avgMean !== null ? parseFloat(stats.avgMean) : null;
  const isMeanPassing = numericMean !== null && !isNaN(numericMean) && numericMean >= 75;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Assessments */}
      <StatCard
        title="Assessments"
        value={stats.totalAssessments}
        trend={stats.totalAssessments > 0 ? "up" : undefined}
        trendValue={stats.totalAssessments > 0 ? "Recorded" : "Empty"}
        badgeVariant={stats.totalAssessments > 0 ? "info" : "neutral"}
        footerLabel="Module Type"
        footerValue="Recorded test modules"
      />

      {/* Card 2: Subject Mean */}
      <StatCard
        title="Subject Mean (Avg)"
        value={stats.avgMean !== null ? `${stats.avgMean} pts` : "—"}
        trend={
          numericMean !== null
            ? isMeanPassing
              ? "up"
              : "down"
            : undefined
        }
        trendValue={
          numericMean !== null
            ? isMeanPassing
              ? "Above Target"
              : "Below Target"
            : undefined
        }
        badgeVariant={
          numericMean !== null
            ? isMeanPassing
              ? "success"
              : "warning"
            : "neutral"
        }
        footerLabel="Score Benchmark"
        footerValue="Average across all tests"
      />

      {/* Card 3: Subject Median */}
      <StatCard
        title="Subject Median"
        value={stats.avgMedian !== null ? `${stats.avgMedian} pts` : "—"}
        trendValue={stats.avgMedian !== null ? "50th %ile" : undefined}
        badgeVariant="neutral"
        footerLabel="Benchmark"
        footerValue="Midpoint score benchmark"
      />

      {/* Card 4: Passing Rate */}
      <StatCard
        title="Passing Rate (≥ 75%)"
        value={stats.passRate !== null ? `${stats.passRate}%` : "—"}
        trend={
          stats.passRate !== null
            ? isPassing
              ? "up"
              : "down"
            : undefined
        }
        trendValue={
          stats.passRate !== null
            ? isPassing
              ? "PRC Qualified"
              : "Intervention"
            : "Standby"
        }
        badgeVariant={
          stats.passRate !== null
            ? isPassing
              ? "success"
              : "danger"
            : "neutral"
        }
        footerLabel="Test Records"
        footerValue={
          totalScored > 0
            ? `${totalPassed} Passed • ${totalFailed} Failed`
            : "No test records"
        }
      />
    </div>
  );
}

export default SubjectStatsBanner;


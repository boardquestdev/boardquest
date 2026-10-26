import { StatCard } from "@/components/custom/cards";
import { Progress } from "@/components/ui/progress";
import type { DashboardAggregateStats } from "./types";

interface ScoresStatsOverviewProps {
  stats: DashboardAggregateStats;
}

export function ScoresStatsOverview({ stats }: ScoresStatsOverviewProps) {
  const isPassing = stats.passRate !== null && stats.passRate >= 75;
  const numericMean = stats.avgMean !== null ? parseFloat(stats.avgMean) : null;
  const isMeanPassing = numericMean !== null && !isNaN(numericMean) && numericMean >= 75;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {/* 1. Total Assessments */}
      <StatCard
        title="Assessments"
        value={stats.totalAssessments}
        trend={stats.totalAssessments > 0 ? "up" : undefined}
        trendValue={stats.totalAssessments > 0 ? "Recorded" : "Empty"}
        badgeVariant={stats.totalAssessments > 0 ? "info" : "neutral"}
        footerLabel="Subject Scope"
        footerValue="Across 6 licensure subjects"
      />

      {/* 2. Cohort Mean */}
      <StatCard
        title="Cohort Mean (Avg)"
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
        footerLabel="Average Score"
        footerValue="Overall cohort benchmark"
      />

      {/* 3. Cohort Median */}
      <StatCard
        title="Cohort Median"
        value={stats.avgMedian !== null ? `${stats.avgMedian} pts` : "—"}
        trendValue={stats.avgMedian !== null ? "50th %ile" : undefined}
        badgeVariant="neutral"
        footerLabel="Benchmark"
        footerValue="50th percentile midpoint"
      />

      {/* 4. Passing Rate */}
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
        footerLabel="Result Breakdown"
        footerValue={`${stats.totalPassed} Passed • ${stats.totalFailed} Failed`}
        footerChildren={
          stats.passRate !== null ? (
            <Progress value={stats.passRate} className="h-1.5 mt-2 bg-muted/60" />
          ) : undefined
        }
      />
    </div>
  );
}

export default ScoresStatsOverview;


import {
  CheckCircle2,
  Hourglass,
  AlertCircle,
  AlertTriangle,
  FileQuestion,
} from "lucide-react";
import { KpiCard } from "@/components/custom/kpi-card";
import type { EncodingTrackerKPIs } from "../types/encodingTracker.types";
import type { KpiInfoData } from "@/components/custom/kpi-card/KpiInfoPopover";

interface EncodingKPICardsProps {
  kpis?: EncodingTrackerKPIs;
  isLoading?: boolean;
  onSelectStatus?: (status: string) => void;
  selectedStatus?: string;
}

const encodingKpiInfo: Record<string, KpiInfoData> = {
  quotasMet: {
    title: "Completed Encoding Quotas",
    whatItIs:
      "Total subject teaching assignments where 100% of the allocated question authoring quota has been fulfilled.",
    whatItsFor:
      "To verify complete faculty authoring coverage across licensure curriculum subjects.",
    whereItComesFrom:
      "Calculated from completed faculty quota assignments in the current school year.",
  },
  inProgress: {
    title: "In Progress Encoding",
    whatItIs:
      "Faculty assignments with active question submissions currently underway towards the target quota.",
    whatItsFor:
      "To track active encoding velocity and monitor faculty progress prior to deadlines.",
    whereItComesFrom:
      "Active question drafts and submissions in the current term.",
  },
  notStarted: {
    title: "Not Started Assignments",
    whatItIs:
      "Subject assignments where zero questions have been authored or drafted so far.",
    whatItsFor:
      "To identify faculty who require immediate onboarding, workload reassignment, or nudges.",
    whereItComesFrom:
      "Allocated faculty quotas with no recorded submissions.",
  },
  overdue: {
    title: "Overdue Submissions",
    whatItIs:
      "Faculty assignments where the scheduled encoding deadline has passed without full quota completion.",
    whatItsFor:
      "To prioritize urgent nudges and administrative interventions before exam publication.",
    whereItComesFrom:
      "Subject target deadlines compared against current date and quota progress.",
  },
  questionsEncoded: {
    title: "Overall Questions Encoded",
    whatItIs:
      "Total questions authored and submitted across all assigned subjects and faculty.",
    whatItsFor:
      "To measure aggregate item bank volume growth against licensure preparation milestones.",
    whereItComesFrom:
      "Total sum of encoded questions across all assigned curriculum subjects.",
  },
};

export function EncodingKPICards({
  kpis,
  isLoading,
  onSelectStatus,
  selectedStatus,
}: EncodingKPICardsProps) {
  const handleStatusClick = (status: string) => {
    if (!onSelectStatus) return;
    if (selectedStatus === status) {
      onSelectStatus("ALL");
    } else {
      onSelectStatus(status);
    }
  };

  // Display skeletons during initial load when no KPI data is available
  if (!kpis || (isLoading && !kpis)) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 font-sans">
        <KpiCard icon={CheckCircle2} title="QUOTAS MET" value={0} isLoading />
        <KpiCard icon={Hourglass} title="IN PROGRESS" value={0} isLoading />
        <KpiCard icon={AlertCircle} title="NOT STARTED" value={0} isLoading />
        <KpiCard icon={AlertTriangle} title="OVERDUE" value={0} isLoading />
        <KpiCard
          icon={FileQuestion}
          title="QUESTIONS ENCODED"
          value={0}
          className="lg:col-span-2"
          isLoading
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 font-sans">
      {/* Quotas Met */}
      <KpiCard
        icon={CheckCircle2}
        title="QUOTAS MET"
        value={kpis.completedCount}
        subtitle="Target quotas achieved"
        info={encodingKpiInfo.quotasMet}
        actionLabel="Filter completed subjects"
        onClick={() => handleStatusClick("COMPLETED")}
        isSelected={selectedStatus === "COMPLETED"}
      />

      {/* In Progress */}
      <KpiCard
        icon={Hourglass}
        title="IN PROGRESS"
        value={kpis.inProgressCount}
        subtitle="Active authoring underway"
        info={encodingKpiInfo.inProgress}
        actionLabel="Filter in-progress subjects"
        onClick={() => handleStatusClick("IN_PROGRESS")}
        isSelected={selectedStatus === "IN_PROGRESS"}
      />

      {/* Not Started */}
      <KpiCard
        icon={AlertCircle}
        title="NOT STARTED"
        value={kpis.notStartedCount}
        subtitle="Awaiting initial progress"
        info={encodingKpiInfo.notStarted}
        actionLabel="Filter not-started subjects"
        onClick={() => handleStatusClick("NOT_STARTED")}
        isSelected={selectedStatus === "NOT_STARTED"}
      />

      {/* Overdue */}
      <KpiCard
        icon={AlertTriangle}
        title="OVERDUE"
        value={kpis.overdueCount}
        subtitle="Passed submission deadline"
        info={encodingKpiInfo.overdue}
        actionLabel="Filter overdue subjects"
        onClick={() => handleStatusClick("OVERDUE")}
        isSelected={selectedStatus === "OVERDUE"}
      />

      {/* Questions Encoded */}
      <KpiCard
        icon={FileQuestion}
        title="QUESTIONS ENCODED"
        value={kpis.totalEncodedQuestions}
        className="lg:col-span-2"
        target={kpis.totalTargetQuestions}
        subtitle={`${kpis.overallCompletionRate}% of target pool completed`}
        info={encodingKpiInfo.questionsEncoded}
        actionLabel="View Question Bank"
        viewLink="/question-bank"
        onClick={() => handleStatusClick("ALL")}
        isSelected={selectedStatus === "ALL"}
      />
    </div>
  );
}

export default EncodingKPICards;

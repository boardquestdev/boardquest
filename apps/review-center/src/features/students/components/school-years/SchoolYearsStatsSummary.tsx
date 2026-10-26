import { StatCard } from "@/components/custom/cards";

interface SchoolYearsStatsSummaryProps {
  totalStudents: number;
  totalSchoolYears: number;
  totalCompleted: number;
}

export function SchoolYearsStatsSummary({
  totalStudents,
  totalSchoolYears,
  totalCompleted,
}: SchoolYearsStatsSummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* 1. Total Enrolled */}
      <StatCard
        title="Total Enrolled Students"
        value={totalStudents}
        trend={totalStudents > 0 ? "up" : undefined}
        trendValue={totalStudents > 0 ? "Active Roster" : "Empty"}
        badgeVariant={totalStudents > 0 ? "success" : "neutral"}
        footerLabel="Student Pool"
        footerValue="Registered candidates"
      />

      {/* 2. School Years */}
      <StatCard
        title="School Years"
        value={totalSchoolYears}
        trend={totalSchoolYears > 0 ? "up" : undefined}
        trendValue={totalSchoolYears > 0 ? "Academic Terms" : "Empty"}
        badgeVariant={totalSchoolYears > 0 ? "info" : "neutral"}
        footerLabel="Database Records"
        footerValue="Recorded academic cycles"
      />

      {/* 3. Completed Students */}
      <StatCard
        title="Completed Candidates"
        value={totalCompleted}
        trend={totalCompleted > 0 ? "up" : undefined}
        trendValue={totalCompleted > 0 ? "Program Alumni" : "None"}
        badgeVariant={totalCompleted > 0 ? "primary" : "neutral"}
        footerLabel="Alumni Status"
        footerValue="Finished review curriculum"
      />
    </div>
  );
}

export default SchoolYearsStatsSummary;


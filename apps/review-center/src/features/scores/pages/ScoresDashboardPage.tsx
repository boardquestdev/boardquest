import { useSearchParams } from "react-router-dom";
import { useAssessments } from "../api/useAssessments";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";
import {
  ScoresStatsOverview,
  SubjectsHeader,
  SubjectListView,
  useScoresDashboardStats,
} from "../components/dashboard";

export function ScoresDashboardPage() {
  const [searchParams] = useSearchParams();
  const { activeSchoolYear } = useActiveSchoolYear();
  const selectedSchoolYear = searchParams.get("sy") || activeSchoolYear;

  // Fetch all assessments to compute category metrics
  const { data: assessmentsData } = useAssessments({
    schoolYear: selectedSchoolYear,
  });

  const assessments = assessmentsData?.assessments || [];
  const { subjectStatsMap, aggregateStats } =
    useScoresDashboardStats(assessments);

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 pb-12 font-sans animate-in fade-in duration-200">
      {/* ── 1. High-Level Statistical Summary Grid (4 Cards) ── */}
      <ScoresStatsOverview stats={aggregateStats} />

      {/* ── 2. MTLE Subjects Directory (List View) ── */}
      <div className="space-y-4 w-full">
        <SubjectsHeader />

        <SubjectListView
          subjectStatsMap={subjectStatsMap}
          selectedSchoolYear={selectedSchoolYear}
        />
      </div>
    </div>
  );
}

export default ScoresDashboardPage;

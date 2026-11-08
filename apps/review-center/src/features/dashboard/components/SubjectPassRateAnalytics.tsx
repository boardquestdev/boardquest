import React from "react";
import { useAssessments } from "@/features/scores/api/useAssessments";
import { useReviewCenterSubjects } from "@/features/scores/api/useSubjects";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";
import {
  useSubjectAnalytics,
  SubjectBenchmarkBarChart,
  LicensureReadinessGauge,
  CoreSubjectsTable,
} from "./analytics";

export function SubjectPassRateAnalytics() {
  const { activeSchoolYear } = useActiveSchoolYear();

  const { data: subjectsData } = useReviewCenterSubjects();
  const { data: assessmentsData } = useAssessments({
    schoolYear: activeSchoolYear,
  });

  const assessments = assessmentsData?.assessments || [];
  const subjects = subjectsData?.subjects;

  const { subjectStats, overallMetrics, chartData, donutData } =
    useSubjectAnalytics(assessments, subjects);

  return (
    <div className="w-full space-y-6 font-sans">
      {/* ── 1. Dual Visualization Panels (Bar Chart & Readiness Donut) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SubjectBenchmarkBarChart
          chartData={chartData}
          activeSchoolYear={activeSchoolYear}
        />
        <LicensureReadinessGauge
          donutData={donutData}
          predictedBoardPassRate={overallMetrics.predictedBoardPassRate}
        />
      </div>

      {/* ── 2. Core Subjects Hub Table List ── */}
      <CoreSubjectsTable
        subjectStats={subjectStats}
        overallMetrics={overallMetrics}
        activeSchoolYear={activeSchoolYear}
      />
    </div>
  );
}

export default SubjectPassRateAnalytics;

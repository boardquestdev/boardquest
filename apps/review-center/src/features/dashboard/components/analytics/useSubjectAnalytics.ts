import { useMemo } from "react";
import {
  MEDTECH_SUBJECT_DETAILS,
  type MedTechSubjectDetail,
  type Assessment,
} from "@/features/scores/types";
import type {
  SubjectStat,
  OverallMetrics,
  BarChartItem,
  DonutData,
} from "./analyticsTypes";

export function useSubjectAnalytics(
  assessments: Assessment[],
  subjects: MedTechSubjectDetail[] = MEDTECH_SUBJECT_DETAILS
) {
  // Aggregate stats per MedTech subject
  const subjectStats = useMemo(() => {
    const subjectList = subjects && subjects.length > 0 ? subjects : MEDTECH_SUBJECT_DETAILS;
    return subjectList.map((subject: MedTechSubjectDetail): SubjectStat => {
      const matching = assessments.filter(
        (a) => a.subject.trim().toLowerCase() === subject.name.trim().toLowerCase()
      );

      let passed = 0;
      let failed = 0;
      let totalMeanSum = 0;
      let meanCount = 0;

      for (const a of matching) {
        passed += a.passCount || 0;
        failed += a.failCount || 0;
        if (a.meanScore !== null && a.meanScore !== undefined) {
          totalMeanSum += a.meanScore;
          meanCount++;
        }
      }

      const totalScored = passed + failed;
      const passRate =
        totalScored > 0 ? Number(((passed / totalScored) * 100).toFixed(1)) : null;
      const avgMean =
        meanCount > 0 ? Number((totalMeanSum / meanCount).toFixed(1)) : null;

      let status: "PASSING" | "BORDERLINE" | "AT_RISK" | "NO_DATA" = "NO_DATA";
      if (passRate !== null) {
        if (passRate >= 75) status = "PASSING";
        else if (passRate >= 60) status = "BORDERLINE";
        else status = "AT_RISK";
      }

      return {
        ...subject,
        passed,
        failed,
        totalScored,
        passRate,
        avgMean,
        assessmentsCount: matching.length,
        status,
      };
    });
  }, [assessments, subjects]);

  // Overall Cohort Metrics & MTLE Weighted Passing Index
  const overallMetrics = useMemo((): OverallMetrics => {
    let totalPassed = 0;
    let totalFailed = 0;

    for (const s of subjectStats) {
      totalPassed += s.passed;
      totalFailed += s.failed;
    }

    const totalScored = totalPassed + totalFailed;
    const overallPassRate =
      totalScored > 0 ? Number(((totalPassed / totalScored) * 100).toFixed(1)) : null;

    // Calculate MTLE Weighted Predicted Index across scored subjects
    let weightedSum = 0;
    let totalWeightsWithScores = 0;

    for (const s of subjectStats) {
      if (s.passRate !== null) {
        weightedSum += s.passRate * (s.weightPercent / 100);
        totalWeightsWithScores += s.weightPercent / 100;
      }
    }

    const predictedBoardPassRate =
      totalWeightsWithScores > 0
        ? Number((weightedSum / totalWeightsWithScores).toFixed(1))
        : null;

    const scoredSubjects = subjectStats.filter((s) => s.passRate !== null);
    const sorted = [...scoredSubjects].sort((a, b) => (b.passRate ?? 0) - (a.passRate ?? 0));

    const topSubject = sorted.length > 0 ? sorted[0] : null;
    const lowestSubject =
      sorted.length > 0 &&
      sorted[sorted.length - 1].passRate !== null &&
      sorted[sorted.length - 1].passRate! < 75
        ? sorted[sorted.length - 1]
        : null;

    const passingCount = scoredSubjects.filter((s) => s.passRate! >= 75).length;
    const borderlineCount = scoredSubjects.filter(
      (s) => s.passRate! >= 60 && s.passRate! < 75
    ).length;
    const atRiskCount = scoredSubjects.filter((s) => s.passRate! < 60).length;

    return {
      totalScored,
      totalPassed,
      totalFailed,
      overallPassRate,
      predictedBoardPassRate,
      topSubject,
      lowestSubject,
      passingCount,
      borderlineCount,
      atRiskCount,
      scoredCount: scoredSubjects.length,
    };
  }, [subjectStats]);

  // Data for the Bar Chart
  const chartData = useMemo((): BarChartItem[] => {
    return subjectStats.map((subject) => {
      const hasData = subject.passRate !== null;
      const rate = hasData ? subject.passRate! : 0;

      return {
        slug: subject.slug,
        name: subject.name,
        code: subject.code,
        weightPercent: subject.weightPercent,
        passRate: rate,
        chartValue: rate,
        hasData,
        passed: subject.passed,
        totalScored: subject.totalScored,
        assessmentsCount: subject.assessmentsCount,
        avgMean: subject.avgMean,
      };
    });
  }, [subjectStats]);

  // Data for the Licensure Readiness Donut Chart
  const donutData = useMemo((): DonutData => {
    const passingSubjects = subjectStats.filter((s) => s.passRate !== null && s.passRate >= 75);
    const borderlineSubjects = subjectStats.filter(
      (s) => s.passRate !== null && s.passRate >= 60 && s.passRate < 75
    );
    const atRiskSubjects = subjectStats.filter((s) => s.passRate !== null && s.passRate < 60);
    const pendingSubjects = subjectStats.filter((s) => s.passRate === null);

    const categories = [
      {
        key: "passing",
        name: "Passing (≥75%)",
        shortName: "Passing",
        value: passingSubjects.length,
        color: "#10b981",
        gradientId: "donutEmeraldGrad",
        subjects: passingSubjects,
      },
      {
        key: "borderline",
        name: "Borderline (60–74%)",
        shortName: "Borderline",
        value: borderlineSubjects.length,
        color: "#f59e0b",
        gradientId: "donutAmberGrad",
        subjects: borderlineSubjects,
      },
      {
        key: "atRisk",
        name: "At Risk (<60%)",
        shortName: "At Risk",
        value: atRiskSubjects.length,
        color: "#f43f5e",
        gradientId: "donutRoseGrad",
        subjects: atRiskSubjects,
      },
      {
        key: "pending",
        name: "Pending Data",
        shortName: "Pending",
        value: pendingSubjects.length,
        color: "#64748b",
        gradientId: "donutSlateGrad",
        subjects: pendingSubjects,
      },
    ];

    const activeSlices = categories.filter((c) => c.value > 0);

    return {
      allCategories: categories,
      activeSlices,
    };
  }, [subjectStats]);

  return {
    subjectStats,
    overallMetrics,
    chartData,
    donutData,
  };
}

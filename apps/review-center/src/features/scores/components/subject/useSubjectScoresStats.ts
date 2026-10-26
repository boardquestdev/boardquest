import { useMemo } from "react";
import type { Assessment } from "../../types";
import type { SubjectAggregateStats } from "./types";

export function useSubjectScoresStats(assessments: Assessment[]): SubjectAggregateStats {
  return useMemo(() => {
    if (assessments.length === 0) {
      return {
        totalAssessments: 0,
        avgMean: null,
        avgMedian: null,
        totalPassed: 0,
        totalFailed: 0,
        passRate: null,
      };
    }

    let totalMeanSum = 0;
    let meanCount = 0;
    let totalMedianSum = 0;
    let medianCount = 0;
    let totalPassed = 0;
    let totalFailed = 0;

    for (const a of assessments) {
      if (a.meanScore !== null && a.meanScore !== undefined) {
        totalMeanSum += a.meanScore;
        meanCount++;
      }
      if (a.medianScore !== null && a.medianScore !== undefined) {
        totalMedianSum += a.medianScore;
        medianCount++;
      }
      totalPassed += a.passCount || 0;
      totalFailed += a.failCount || 0;
    }

    const totalStudentsScored = totalPassed + totalFailed;
    const passRate =
      totalStudentsScored > 0
        ? Number(((totalPassed / totalStudentsScored) * 100).toFixed(1))
        : null;

    return {
      totalAssessments: assessments.length,
      avgMean: meanCount > 0 ? (totalMeanSum / meanCount).toFixed(1) : null,
      avgMedian: medianCount > 0 ? (totalMedianSum / medianCount).toFixed(1) : null,
      totalPassed,
      totalFailed,
      passRate,
    };
  }, [assessments]);
}

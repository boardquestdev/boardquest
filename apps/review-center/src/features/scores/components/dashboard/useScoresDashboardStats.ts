import { useMemo } from "react";
import type { Assessment, MedTechSubjectDetail } from "../../types";
import { MEDTECH_SUBJECT_DETAILS } from "../../types";
import type { DashboardAggregateStats, SubjectStatsMap } from "./types";

export function useScoresDashboardStats(
  assessments: Assessment[],
  subjects: MedTechSubjectDetail[] = MEDTECH_SUBJECT_DETAILS
) {
  const subjectStatsMap = useMemo<SubjectStatsMap>(() => {
    const map: SubjectStatsMap = new Map();

    const subjectList = subjects && subjects.length > 0 ? subjects : MEDTECH_SUBJECT_DETAILS;
    for (const detail of subjectList) {
      map.set(detail.name, {
        count: 0,
        meanSum: 0,
        meanCount: 0,
        passed: 0,
        totalScored: 0,
      });
    }

    for (const a of assessments) {
      const existing = map.get(a.subject) || {
        count: 0,
        meanSum: 0,
        meanCount: 0,
        passed: 0,
        totalScored: 0,
      };
      existing.count++;
      if (a.meanScore !== null && a.meanScore !== undefined) {
        existing.meanSum += a.meanScore;
        existing.meanCount++;
      }
      existing.passed += a.passCount || 0;
      existing.totalScored += (a.passCount || 0) + (a.failCount || 0);
      map.set(a.subject, existing);
    }

    return map;
  }, [assessments, subjects]);

  const aggregateStats = useMemo<DashboardAggregateStats>(() => {
    if (assessments.length === 0) {
      return {
        totalAssessments: 0,
        avgMean: null,
        avgMedian: null,
        totalPassed: 0,
        totalFailed: 0,
        totalStudentsScored: 0,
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
      avgMedian:
        medianCount > 0 ? (totalMedianSum / medianCount).toFixed(1) : null,
      totalPassed,
      totalFailed,
      totalStudentsScored,
      passRate,
    };
  }, [assessments]);

  return { subjectStatsMap, aggregateStats };
}

export interface SubjectAggregateStats {
  totalAssessments: number;
  avgMean: string | null;
  avgMedian: string | null;
  totalPassed: number;
  totalFailed: number;
  passRate: number | null;
}

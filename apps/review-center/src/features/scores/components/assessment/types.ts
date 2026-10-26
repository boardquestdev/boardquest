import type { ScoreRecord } from "../../types";

export interface StudentScoreRow {
  candidateId: string;
  name: string;
  email: string;
  schoolId: string;
  scoreRecord?: ScoreRecord;
  score: number | null;
  percentage: number | null;
  percentile: number | null;
  status: string;
  emailStatus: string;
}

export type ScoreStatusFilter =
  | "ALL"
  | "RECORDED"
  | "NOT_RECORDED"
  | "PASSED"
  | "FAILED";

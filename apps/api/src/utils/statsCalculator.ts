/**
 * Statistical calculations engine for Review Center assessments and board ratings.
 */

export const MEDTECH_SUBJECT_WEIGHTS: Record<string, number> = {
  "Clinical Chemistry": 0.20,
  "Microbiology": 0.20,
  "Microbiology & Parasitology": 0.20,
  "Hematology": 0.20,
  "Immunology & Serology and Immunohematology": 0.20,
  "Clinical Microscopy & Parasitology": 0.10,
  "Histopathology and Medtech Laws": 0.10,
};

export const MEDTECH_SUBJECTS = [
  "Clinical Chemistry",
  "Microbiology & Parasitology",
  "Hematology",
  "Immunology & Serology and Immunohematology",
  "Clinical Microscopy & Parasitology",
  "Histopathology and Medtech Laws",
] as const;

export type MedTechSubject = (typeof MEDTECH_SUBJECTS)[number];

/**
 * Standardize subject name matching while preserving custom institutional subjects.
 */
export function normalizeMedTechSubject(subject: string): string {
  if (!subject) return "";
  const trimmed = subject.trim();
  const lower = trimmed.toLowerCase();

  // 1. Exact match with standard MTLE board subjects
  for (const std of MEDTECH_SUBJECTS) {
    if (std.toLowerCase() === lower) {
      return std;
    }
  }

  // 2. Specific standard board exam acronyms and canonical abbreviations
  if (lower === "cc" || lower === "clin chem") return "Clinical Chemistry";
  if (lower === "micro" || lower === "microbio" || lower === "microbiology") return "Microbiology & Parasitology";
  if (lower === "hema") return "Hematology";
  if (lower === "is-ih" || lower === "is" || lower === "ih" || lower === "immuno-sero" || lower === "blood banking") {
    return "Immunology & Serology and Immunohematology";
  }
  if (lower === "cm" || lower === "clin micro" || lower === "urinalysis") {
    return "Clinical Microscopy & Parasitology";
  }
  if (lower === "histo-law" || lower === "histopath" || lower === "medtech law" || lower === "medtech laws") {
    return "Histopathology and Medtech Laws";
  }

  // 3. Fallback to existing subject as a custom / institutional subject
  return trimmed;
}

/**
 * Compute the Mean of an array of numeric scores.
 */
export function calculateMean(scores: number[]): number {
  if (!scores || scores.length === 0) return 0;
  const sum = scores.reduce((acc, curr) => acc + curr, 0);
  return Number((sum / scores.length).toFixed(2));
}

/**
 * Compute the Median of an array of numeric scores.
 */
export function calculateMedian(scores: number[]): number {
  if (!scores || scores.length === 0) return 0;
  const sorted = [...scores].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 !== 0) {
    return Number(sorted[mid].toFixed(2));
  }
  return Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
}

/**
 * Compute the Mode(s) of an array of numeric scores.
 * Returns array of modal scores. If all scores have frequency 1 or identical frequency, returns [].
 */
export function calculateMode(scores: number[]): number[] {
  if (!scores || scores.length === 0) return [];
  if (scores.length === 1) return [scores[0]];

  const freqMap = new Map<number, number>();
  for (const s of scores) {
    const val = Number(s.toFixed(2));
    freqMap.set(val, (freqMap.get(val) || 0) + 1);
  }

  let maxFreq = 0;
  for (const freq of freqMap.values()) {
    if (freq > maxFreq) {
      maxFreq = freq;
    }
  }

  // If max frequency is 1 (all distinct) or every item has the same frequency, there is no unique mode
  if (maxFreq === 1) return [];

  const modes: number[] = [];
  let allEqualFreq = true;
  for (const [val, freq] of freqMap.entries()) {
    if (freq === maxFreq) {
      modes.push(val);
    } else {
      allEqualFreq = false;
    }
  }

  if (allEqualFreq && freqMap.size > 1) {
    return [];
  }

  return modes.sort((a, b) => a - b);
}

/**
 * Calculate Midpoint Percentile Rank for each student.
 * Midpoint formula properly handles ties:
 * Percentile = ((scores_less + 0.5 * scores_equal) / N) * 100
 */
export function calculatePercentileRanks(
  items: { candidateId: string; score: number }[]
): Map<string, number> {
  const result = new Map<string, number>();
  if (!items || items.length === 0) return result;

  const N = items.length;
  const allScores = items.map((i) => i.score);

  for (const item of items) {
    let strictlyLess = 0;
    let equal = 0;

    for (const s of allScores) {
      if (s < item.score) {
        strictlyLess++;
      } else if (s === item.score) {
        equal++;
      }
    }

    const percentile = ((strictlyLess + 0.5 * equal) / N) * 100;
    result.set(item.candidateId, Number(percentile.toFixed(2)));
  }

  return result;
}

/**
 * Calculate General Weighted Average (GWA) based on official Philippine MedTech Board Exam weights.
 */
export function calculateMedTechGeneralAverage(
  subjectScores: { subject: string; score: number }[]
): {
  gwa: number;
  passed: boolean;
  conditionFailed: boolean;
  failedSubjects: string[];
} {
  let weightedSum = 0;
  let totalWeight = 0;
  const failedSubjects: string[] = [];

  for (const item of subjectScores) {
    const normalized = normalizeMedTechSubject(item.subject);
    const weight = MEDTECH_SUBJECT_WEIGHTS[normalized] || 0.1667; // fallback equal weight
    weightedSum += item.score * weight;
    totalWeight += weight;

    if (item.score < 50) {
      failedSubjects.push(normalized);
    }
  }

  const gwa = totalWeight > 0 ? Number((weightedSum / totalWeight).toFixed(2)) : 0;
  const conditionFailed = failedSubjects.length > 0;
  const passed = gwa >= 75 && !conditionFailed;

  return {
    gwa,
    passed,
    conditionFailed,
    failedSubjects,
  };
}

/**
 * Input parameters for evaluating subject proficiency across exams, database mastery, and lessons.
 */
import {
  calculateCanonicalSubjectProficiency,
  calculateReadinessScore as engineCalculateReadinessScore,
  calculateStandingTier as engineCalculateStandingTier,
} from "../services/shared/studentMetrics.engine";

export interface SubjectProficiencyInput {
  subject?: string;
  dbMastery?: {
    proficiency?: number | null;
    status?: string | null;
    topicCoverage?: number | null;
    passingTopics?: number | null;
    totalTopics?: number | null;
  } | null;
  exams?: {
    score?: number | null;
    accuracy?: number | null;
    total?: number | null;
  }[];
  completedLessons?: number;
  totalLessons?: number;
  availableQuestionsCount?: number;
}

export interface SubjectProficiencyResult {
  proficiency: number;
  status: string;
  lessonsDone: number;
}

/**
 * Delegates to the canonical Game proficiency & status engine so legacy callers
 * produce the exact same volume-weighted scores and status gates.
 */
export function calculateSubjectProficiency(
  input: SubjectProficiencyInput
): SubjectProficiencyResult {
  const result = calculateCanonicalSubjectProficiency({
    subject: input.subject || "",
    dbMastery: input.dbMastery,
    exams: input.exams,
    completedLessons: input.completedLessons,
    totalLessons: input.totalLessons,
    availableQuestionsCount: input.availableQuestionsCount,
  });

  return {
    proficiency: result.proficiency,
    status: result.status,
    lessonsDone: result.lessonsDone,
  };
}

export const calculateReadinessScore = engineCalculateReadinessScore;
export const calculateStandingTier = engineCalculateStandingTier;

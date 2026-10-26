import { useMemo } from "react";
import type { Assessment, ScoreRecord } from "../../types";
import type { StudentScoreRow } from "./types";

interface UseStudentScoreRowsParams {
  enrolledCandidates: Array<{
    id: string;
    name: string;
    email: string;
    schoolId?: string;
  }>;
  assessment?: Assessment;
  searchTerm: string;
  statusFilter: string;
}

export function useStudentScoreRows({
  enrolledCandidates,
  assessment,
  searchTerm,
  statusFilter,
}: UseStudentScoreRowsParams): StudentScoreRow[] {
  return useMemo(() => {
    const scoresMap = new Map<string, ScoreRecord>();
    if (assessment?.scores) {
      for (const s of assessment.scores) {
        scoresMap.set(s.candidateId, s);
      }
    }

    // List all enrolled candidates in this school year
    const allStudents: StudentScoreRow[] = enrolledCandidates.map((c) => {
      const scoreRecord = scoresMap.get(c.id);
      return {
        candidateId: c.id,
        name: c.name,
        email: c.email,
        schoolId: c.schoolId || "—",
        scoreRecord,
        score: scoreRecord?.score ?? null,
        percentage: scoreRecord?.percentage ?? null,
        percentile: scoreRecord?.percentile ?? null,
        status: scoreRecord?.status ?? "NOT_RECORDED",
        emailStatus: scoreRecord?.emailStatus ?? "NOT_SENT",
      };
    });

    // Include any score records for candidates not in current enrolledCandidates list
    for (const s of assessment?.scores || []) {
      const exists = allStudents.some((st) => st.candidateId === s.candidateId);
      if (!exists && s.candidate) {
        allStudents.push({
          candidateId: s.candidateId,
          name: s.candidate.name,
          email: s.candidate.email,
          schoolId: s.candidate.schoolId || "—",
          scoreRecord: s,
          score: s.score,
          percentage: s.percentage,
          percentile: s.percentile,
          status: s.status,
          emailStatus: s.emailStatus,
        });
      }
    }

    // Filter by search & score status
    return allStudents.filter((row) => {
      const matchesSearch =
        !searchTerm ||
        row.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.schoolId.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      if (statusFilter === "ALL") return true;
      if (statusFilter === "RECORDED") return row.score !== null;
      if (statusFilter === "NOT_RECORDED") return row.score === null;
      if (statusFilter === "PASSED") {
        return (
          row.percentage !== null &&
          row.percentage >= (assessment?.passingRate || 75)
        );
      }
      if (statusFilter === "FAILED") {
        return (
          row.percentage !== null &&
          row.percentage < (assessment?.passingRate || 75)
        );
      }

      return true;
    });
  }, [enrolledCandidates, assessment, searchTerm, statusFilter]);
}

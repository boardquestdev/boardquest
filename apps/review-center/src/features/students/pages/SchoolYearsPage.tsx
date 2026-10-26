import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCandidates, useSchoolYears } from "../api/useCandidates";
import {
  CreateSchoolYearModal,
  EditSchoolYearModal,
  DeleteSchoolYearModal,
  SchoolYearsStatsSummary,
  SchoolYearDirectoryList,
} from "../components/school-years";

export function SchoolYearsPage() {
  const navigate = useNavigate();
  const [isNewYearModalOpen, setIsNewYearModalOpen] = useState(false);
  const [editingSchoolYear, setEditingSchoolYear] = useState<string | null>(
    null
  );
  const [deletingSchoolYear, setDeletingSchoolYear] = useState<string | null>(
    null
  );

  const { data: candidatesData, isLoading: isCandidatesLoading } =
    useCandidates();
  const { data: dbSchoolYears = [], isLoading: isSchoolYearsLoading } =
    useSchoolYears();

  const allCandidatesList = useMemo(
    () => candidatesData?.candidates || [],
    [candidatesData?.candidates]
  );

  // Strictly use actual school years from the database
  const allSchoolYearsList = useMemo(() => {
    const candidateYears = candidatesData?.schoolYears || [];
    return Array.from(new Set([...dbSchoolYears, ...candidateYears])).sort(
      (a, b) => b.localeCompare(a)
    );
  }, [dbSchoolYears, candidatesData?.schoolYears]);

  const schoolYearStats = useMemo(() => {
    const statsMap: Record<
      string,
      { count: number; completedCount: number }
    > = {};

    allSchoolYearsList.forEach((sy) => {
      statsMap[sy] = { count: 0, completedCount: 0 };
    });

    allCandidatesList.forEach((c) => {
      const sy = c.schoolYear;
      if (sy) {
        if (!statsMap[sy]) {
          statsMap[sy] = { count: 0, completedCount: 0 };
        }
        statsMap[sy].count++;
        if (c.status === "COMPLETED") {
          statsMap[sy].completedCount++;
        }
      }
    });

    return statsMap;
  }, [allSchoolYearsList, allCandidatesList]);

  const isLoading = isCandidatesLoading || isSchoolYearsLoading;
  const totalCompleted = allCandidatesList.filter(
    (c) => c.status === "COMPLETED"
  ).length;

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 font-sans pb-12 animate-in fade-in duration-200">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <Users className="size-6 text-primary shrink-0" />
            <span>Enrolled Students</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Select a school year below to view enrolled students.
          </p>
        </div>

        <Button
          onClick={() => setIsNewYearModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-4 h-9 rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Plus size={15} />
          <span>New School Year</span>
        </Button>
      </div>

      {/* ── Summary Cards ── */}
      <SchoolYearsStatsSummary
        totalStudents={allCandidatesList.length}
        totalSchoolYears={allSchoolYearsList.length}
        totalCompleted={totalCompleted}
      />

      {/* ── School Years Directory List ── */}
      <SchoolYearDirectoryList
        schoolYears={allSchoolYearsList}
        statsMap={schoolYearStats}
        isLoading={isLoading}
        onSelectSchoolYear={(sy) => navigate(`/candidates/${sy}`)}
        onEditSchoolYear={(sy) => setEditingSchoolYear(sy)}
        onDeleteSchoolYear={(sy) => setDeletingSchoolYear(sy)}
        onCreateClick={() => setIsNewYearModalOpen(true)}
      />

      {/* ── Create New School Year Modal ── */}
      <CreateSchoolYearModal
        open={isNewYearModalOpen}
        onOpenChange={setIsNewYearModalOpen}
      />

      {/* ── Edit School Year Modal ── */}
      <EditSchoolYearModal
        schoolYear={editingSchoolYear}
        onClose={() => setEditingSchoolYear(null)}
      />

      {/* ── Delete School Year Confirmation Modal ── */}
      <DeleteSchoolYearModal
        schoolYear={deletingSchoolYear}
        candidateCount={
          deletingSchoolYear
            ? schoolYearStats[deletingSchoolYear]?.count || 0
            : 0
        }
        onClose={() => setDeletingSchoolYear(null)}
      />
    </div>
  );
}

export default SchoolYearsPage;

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAssessments } from "../api/useAssessments";
import { useReviewCenterSubjects, useDeleteReviewCenterSubject } from "../api/useSubjects";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";
import {
  ScoresStatsOverview,
  SubjectsHeader,
  SubjectListView,
  useScoresDashboardStats,
} from "../components/dashboard";
import { AddSubjectModal } from "../components/AddSubjectModal";
import { ConfirmDialog } from "@/components/custom/ConfirmDialog";
import { toast } from "sonner";

export function ScoresDashboardPage() {
  const [searchParams] = useSearchParams();
  const { activeSchoolYear } = useActiveSchoolYear();
  const selectedSchoolYear = searchParams.get("sy") || activeSchoolYear;

  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<{ id: string; name: string } | null>(null);

  // Fetch subjects (standard 6 + custom review center subjects)
  const { data: subjectsData } = useReviewCenterSubjects();
  const subjects = subjectsData?.subjects || [];

  // Fetch all assessments to compute category metrics
  const { data: assessmentsData } = useAssessments({
    schoolYear: selectedSchoolYear,
  });

  const assessments = assessmentsData?.assessments || [];
  const { subjectStatsMap, aggregateStats } = useScoresDashboardStats(assessments, subjects);

  const deleteSubjectMutation = useDeleteReviewCenterSubject();

  const handleConfirmDeleteSubject = () => {
    if (!subjectToDelete) return;
    deleteSubjectMutation.mutate(subjectToDelete.id, {
      onSuccess: () => {
        toast.success(`Subject "${subjectToDelete.name}" deleted successfully.`);
        setSubjectToDelete(null);
      },
      onError: (err: any) => {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to delete subject.";
        toast.error(msg);
      },
    });
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 pb-12 font-sans animate-in fade-in duration-200">
      {/* ── 1. High-Level Statistical Summary Grid (4 Cards) ── */}
      <ScoresStatsOverview stats={aggregateStats} />

      {/* ── 2. Subjects Directory (List View) ── */}
      <div className="space-y-4 w-full">
        <SubjectsHeader
          totalSubjects={subjects.length}
          onAddSubject={() => setIsAddSubjectOpen(true)}
        />

        <SubjectListView
          subjects={subjects}
          subjectStatsMap={subjectStatsMap}
          selectedSchoolYear={selectedSchoolYear}
          onDeleteSubject={(id, name) => setSubjectToDelete({ id, name })}
        />
      </div>

      {/* ── 3. Add Subject Modal ── */}
      <AddSubjectModal
        open={isAddSubjectOpen}
        onOpenChange={setIsAddSubjectOpen}
      />

      {/* ── 4. Delete Subject Confirmation Dialog ── */}
      <ConfirmDialog
        open={Boolean(subjectToDelete)}
        onOpenChange={(open) => !open && setSubjectToDelete(null)}
        title="Delete Custom Subject"
        description={`Are you sure you want to delete "${subjectToDelete?.name}"? You can only delete custom subjects that have zero recorded assessments.`}
        confirmLabel="Delete Subject"
        confirmText="Delete Subject"
        variant="destructive"
        icon="danger"
        isLoading={deleteSubjectMutation.isPending}
        onConfirm={handleConfirmDeleteSubject}
      />
    </div>
  );
}

export default ScoresDashboardPage;

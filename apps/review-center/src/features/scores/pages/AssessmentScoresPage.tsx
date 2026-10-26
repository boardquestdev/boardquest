import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  useAssessment,
  useDeleteAssessment,
  useEmailGradeReports,
  downloadAssessmentTemplate,
} from "../api/useAssessments";
import { useCandidates } from "@/features/students/api/useCandidates";
import { getSubjectBySlug } from "../types";
import {
  AssessmentPageHeader,
  AssessmentStatsBanner,
  AssessmentScoresTable,
  AssessmentScoresModals,
  useStudentScoreRows,
  type StudentScoreRow,
} from "../components/assessment";

export function AssessmentScoresPage() {
  const { assessmentId, subjectSlug } = useParams<{
    assessmentId: string;
    subjectSlug?: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Queries
  const {
    data: assessmentData,
    isLoading: isAssessmentLoading,
    refetch: refetchAssessment,
  } = useAssessment(assessmentId);
  const assessment = assessmentData?.assessment;

  const subjectDetail = getSubjectBySlug(
    subjectSlug ||
      (assessment?.subject
        ? assessment.subject.toLowerCase().replace(/[^a-z0-9]/g, "-")
        : undefined)
  );
  const activeSubjectName =
    assessment?.subject || subjectDetail?.name || "Clinical Chemistry";
  const activeSchoolYear =
    assessment?.schoolYear || searchParams.get("sy") || "2026-2027";

  const { data: candidatesData } = useCandidates({
    schoolYear: activeSchoolYear,
  });

  const enrolledCandidates = candidatesData?.candidates || [];

  // Local state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [pdfPreviewData, setPdfPreviewData] = useState<{
    assessmentId: string;
    candidateId?: string;
  } | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [manualScoreStudent, setManualScoreStudent] =
    useState<StudentScoreRow | null>(null);

  const deleteAssessmentMutation = useDeleteAssessment();
  const emailReportsMutation = useEmailGradeReports();

  // Filtered student rows
  const studentRows = useStudentScoreRows({
    enrolledCandidates,
    assessment,
    searchTerm,
    statusFilter,
  });

  const hasScores =
    (assessment?._count?.scores ?? 0) > 0 ||
    (assessment?.scores?.length ?? 0) > 0;

  const handleDownloadTemplate = async () => {
    if (!assessment) return;
    try {
      await downloadAssessmentTemplate(assessment.id, assessment.title);
      toast.success("Roster template downloaded.");
    } catch {
      toast.error("Failed to download template.");
    }
  };

  const handleEmailConfirm = () => {
    if (!assessment) return;
    emailReportsMutation.mutate(
      { assessmentId: assessment.id },
      {
        onSuccess: (res) => {
          toast.success(
            `Dispatched grade reports: ${res?.sentCount || 0} sent.`
          );
          setIsEmailDialogOpen(false);
          refetchAssessment();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to send emails.");
        },
      }
    );
  };

  const handleDeleteConfirm = () => {
    if (!assessment) return;
    deleteAssessmentMutation.mutate(assessment.id, {
      onSuccess: () => {
        toast.success("Assessment deleted.");
        setIsDeleteDialogOpen(false);
        navigate(
          `/scores/subject/${subjectDetail?.slug || "clinical-chemistry"}?sy=${activeSchoolYear}`
        );
      },
      onError: (err: any) => {
        toast.error(
          err?.response?.data?.message || "Failed to delete assessment."
        );
      },
    });
  };

  if (isAssessmentLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center font-sans text-sm text-muted-foreground animate-pulse">
        Loading assessment details & scores...
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="p-12 text-center border border-dashed border-border rounded-2xl bg-card max-w-lg mx-auto mt-12">
        <AlertCircle className="size-8 text-destructive mx-auto mb-3" />
        <h3 className="text-base font-bold text-foreground">
          Assessment Not Found
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          This assessment does not exist or you do not have permission to view
          it.
        </p>
        <Button
          onClick={() => navigate("/scores")}
          size="sm"
          className="mt-4 font-bold"
        >
          Return to Scores Hub
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 font-sans pb-12 animate-in fade-in duration-200">
      {/* ── 1. Page Header & Top Actions ── */}
      <AssessmentPageHeader
        assessment={assessment}
        activeSubjectName={activeSubjectName}
        hasScores={hasScores}
        isEmailPending={emailReportsMutation.isPending}
        onBack={() =>
          navigate(
            `/scores/subject/${subjectDetail?.slug || "clinical-chemistry"}?sy=${activeSchoolYear}`
          )
        }
        onUploadOpen={() => setIsUploadOpen(true)}
        onPreviewPdf={() => setPdfPreviewData({ assessmentId: assessment.id })}
        onEmailReports={() => setIsEmailDialogOpen(true)}
        onDownloadTemplate={handleDownloadTemplate}
        onDeleteAssessment={() => setIsDeleteDialogOpen(true)}
      />

      {/* ── 2. Cohort Statistical KPI Cards for this Assessment ── */}
      <AssessmentStatsBanner
        assessment={assessment}
        enrolledCount={enrolledCandidates.length}
      />

      {/* ── 3. Filter Bar & Student Scores Table ── */}
      <AssessmentScoresTable
        assessment={assessment}
        studentRows={studentRows}
        hasScores={hasScores}
        enrolledCandidatesCount={enrolledCandidates.length}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onDownloadTemplate={handleDownloadTemplate}
        onUploadOpen={() => setIsUploadOpen(true)}
        onEditScore={(student) => setManualScoreStudent(student)}
        onPreviewPdf={(candidateId) =>
          setPdfPreviewData({ assessmentId: assessment.id, candidateId })
        }
      />

      {/* ── 4. Modals & Dialogs ── */}
      <AssessmentScoresModals
        assessment={assessment}
        isUploadOpen={isUploadOpen}
        onOpenChangeUpload={setIsUploadOpen}
        manualScoreStudent={manualScoreStudent}
        onCloseManualScore={() => setManualScoreStudent(null)}
        pdfPreviewData={pdfPreviewData}
        onClosePdfPreview={() => setPdfPreviewData(null)}
        isEmailDialogOpen={isEmailDialogOpen}
        onOpenChangeEmailDialog={setIsEmailDialogOpen}
        isEmailLoading={emailReportsMutation.isPending}
        onConfirmEmail={handleEmailConfirm}
        isDeleteDialogOpen={isDeleteDialogOpen}
        onOpenChangeDeleteDialog={setIsDeleteDialogOpen}
        isDeleteLoading={deleteAssessmentMutation.isPending}
        onConfirmDelete={handleDeleteConfirm}
        onRefreshAssessment={refetchAssessment}
      />
    </div>
  );
}

export default AssessmentScoresPage;

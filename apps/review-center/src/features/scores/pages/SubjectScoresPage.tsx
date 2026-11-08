import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  useAssessments,
  useDeleteAssessment,
  useEmailGradeReports,
} from "../api/useAssessments";
import { useReviewCenterSubjects } from "../api/useSubjects";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";
import { getSubjectBySlug, MEDTECH_SUBJECT_DETAILS } from "../types";
import type { MedTechSubject, Assessment } from "../types";
import {
  SubjectPageHeader,
  SubjectStatsBanner,
  SubjectAssessmentFilters,
  SubjectAssessmentsList,
  SubjectScoresModals,
  useSubjectScoresStats,
} from "../components/subject";

export function SubjectScoresPage() {
  const { subjectSlug } = useParams<{ subjectSlug: string }>();
  const navigate = useNavigate();

  const { data: subjectsData } = useReviewCenterSubjects();
  const subjects = useMemo(() => {
    return subjectsData?.subjects || MEDTECH_SUBJECT_DETAILS;
  }, [subjectsData]);

  const subjectDetail = getSubjectBySlug(subjectSlug, subjects);
  const currentSubjectName: MedTechSubject =
    subjectDetail?.name || "Clinical Chemistry";

  const { activeSchoolYear, schoolYears } = useActiveSchoolYear();
  const selectedSchoolYear = activeSchoolYear;

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Reset pagination when active school year changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeSchoolYear]);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [uploadAssessment, setUploadAssessment] = useState<Assessment | null>(
    null
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );
  const [pdfPreviewData, setPdfPreviewData] = useState<{
    assessmentId: string;
    candidateId?: string;
  } | null>(null);
  const [deleteConfirmData, setDeleteConfirmData] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [emailConfirmData, setEmailConfirmData] = useState<{
    id: string;
    title: string;
  } | null>(null);

  // Queries
  const { data: assessmentsData, refetch: refetchAssessments } = useAssessments({
    schoolYear: selectedSchoolYear,
    subject: currentSubjectName,
    search: searchTerm || undefined,
  });

  const deleteAssessmentMutation = useDeleteAssessment();
  const emailReportsMutation = useEmailGradeReports();

  const assessments = assessmentsData?.assessments || [];
  const aggregateStats = useSubjectScoresStats(assessments);

  const totalAssessments = assessments.length;
  const totalPages = Math.max(1, Math.ceil(totalAssessments / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);

  // Clamp page if total pages shrink
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Paginated assessments for the current page
  const paginatedAssessments = useMemo(() => {
    const start = (validCurrentPage - 1) * pageSize;
    return assessments.slice(start, start + pageSize);
  }, [assessments, validCurrentPage, pageSize]);

  const handleDeleteConfirm = () => {
    if (!deleteConfirmData) return;
    deleteAssessmentMutation.mutate(deleteConfirmData.id, {
      onSuccess: () => {
        toast.success("Assessment deleted.");
        setDeleteConfirmData(null);
        refetchAssessments();
      },
      onError: (err: any) => {
        toast.error(
          err?.response?.data?.message || "Failed to delete assessment."
        );
      },
    });
  };

  const handleEmailConfirm = () => {
    if (!emailConfirmData) return;
    emailReportsMutation.mutate(
      { assessmentId: emailConfirmData.id },
      {
        onSuccess: (res) => {
          toast.success(
            `Dispatched grade reports: ${res?.sentCount || 0} sent.`
          );
          setEmailConfirmData(null);
          refetchAssessments();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to send emails.");
        },
      }
    );
  };

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 font-sans pb-12 animate-in fade-in duration-200">
      {/* ── 1. Page Header & Top Actions ── */}
      <SubjectPageHeader
        currentSubjectName={currentSubjectName}
        subjectDetail={subjectDetail}
        selectedSchoolYear={selectedSchoolYear}
        subjects={subjects}
        onBack={() => navigate(`/scores?sy=${selectedSchoolYear}`)}
        onCreateOpen={() => setIsCreateOpen(true)}
        onSubjectChange={(slug) =>
          navigate(`/scores/subject/${slug}?sy=${selectedSchoolYear}`)
        }
      />

      {/* ── 2. Cohort Statistical Summary Banner ── */}
      <SubjectStatsBanner stats={aggregateStats} />

      {/* ── 3. Filters Bar ── */}
      <SubjectAssessmentFilters
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
      />

      {/* ── 4. Main View Content: Assessments List ── */}
      <SubjectAssessmentsList
        assessments={assessments}
        paginatedAssessments={paginatedAssessments}
        currentSubjectName={currentSubjectName}
        currentPage={validCurrentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={(p) => setCurrentPage(p)}
        onPageSizeChange={handlePageSizeChange}
        onCreateOpen={() => setIsCreateOpen(true)}
        onNavigateAssessment={(id) =>
          navigate(
            `/scores/subject/${subjectDetail?.slug || "clinical-chemistry"}/assessment/${id}?sy=${selectedSchoolYear}`
          )
        }
        onPreviewPdf={(assessmentId) => setPdfPreviewData({ assessmentId })}
        onEmailReports={(id, title) => setEmailConfirmData({ id, title })}
        onDeleteAssessment={(id, title) => setDeleteConfirmData({ id, title })}
        isEmailPending={emailReportsMutation.isPending}
      />

      {/* ── 5. Modals & Drawers ── */}
      <SubjectScoresModals
        isCreateOpen={isCreateOpen}
        onOpenChangeCreate={setIsCreateOpen}
        uploadAssessment={uploadAssessment}
        onCloseUpload={() => setUploadAssessment(null)}
        selectedCandidateId={selectedCandidateId}
        onCloseCandidateDrawer={() => setSelectedCandidateId(null)}
        pdfPreviewData={pdfPreviewData}
        onClosePdfPreview={() => setPdfPreviewData(null)}
        onPreviewCandidatePdf={(assessmentId, candidateId) =>
          setPdfPreviewData({ assessmentId, candidateId })
        }
        deleteConfirmData={deleteConfirmData}
        onCloseDeleteConfirm={() => setDeleteConfirmData(null)}
        onConfirmDelete={handleDeleteConfirm}
        isDeleteLoading={deleteAssessmentMutation.isPending}
        emailConfirmData={emailConfirmData}
        onCloseEmailConfirm={() => setEmailConfirmData(null)}
        onConfirmEmail={handleEmailConfirm}
        isEmailLoading={emailReportsMutation.isPending}
        selectedSchoolYear={selectedSchoolYear}
        currentSubjectName={currentSubjectName}
        schoolYears={schoolYears}
        onRefreshAssessments={refetchAssessments}
      />
    </div>
  );
}

export default SubjectScoresPage;

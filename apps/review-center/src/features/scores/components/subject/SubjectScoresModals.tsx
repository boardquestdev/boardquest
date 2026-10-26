import { toast } from "sonner";
import { CreateAssessmentModal } from "../CreateAssessmentModal";
import { BulkScoreUploadModal } from "../BulkScoreUploadModal";
import { CandidateScoreDrawer } from "../CandidateScoreDrawer";
import { PdfPreviewModal } from "../PdfPreviewModal";
import { ConfirmDialog } from "@/components/custom/ConfirmDialog";
import { DeleteAssessmentModal } from "../DeleteAssessmentModal";
import type { Assessment, MedTechSubject } from "../../types";

interface SubjectScoresModalsProps {
  isCreateOpen: boolean;
  onOpenChangeCreate: (open: boolean) => void;
  uploadAssessment: Assessment | null;
  onCloseUpload: () => void;
  selectedCandidateId: string | null;
  onCloseCandidateDrawer: () => void;
  pdfPreviewData: { assessmentId: string; candidateId?: string } | null;
  onClosePdfPreview: () => void;
  onPreviewCandidatePdf: (assessmentId: string, candidateId: string) => void;
  deleteConfirmData: { id: string; title: string } | null;
  onCloseDeleteConfirm: () => void;
  onConfirmDelete: () => void;
  isDeleteLoading: boolean;
  emailConfirmData: { id: string; title: string } | null;
  onCloseEmailConfirm: () => void;
  onConfirmEmail: () => void;
  isEmailLoading: boolean;
  selectedSchoolYear: string;
  currentSubjectName: MedTechSubject;
  schoolYears?: string[];
  onRefreshAssessments: () => void;
}

export function SubjectScoresModals({
  isCreateOpen,
  onOpenChangeCreate,
  uploadAssessment,
  onCloseUpload,
  selectedCandidateId,
  onCloseCandidateDrawer,
  pdfPreviewData,
  onClosePdfPreview,
  onPreviewCandidatePdf,
  deleteConfirmData,
  onCloseDeleteConfirm,
  onConfirmDelete,
  isDeleteLoading,
  emailConfirmData,
  onCloseEmailConfirm,
  onConfirmEmail,
  isEmailLoading,
  selectedSchoolYear,
  currentSubjectName,
  schoolYears,
  onRefreshAssessments,
}: SubjectScoresModalsProps) {
  return (
    <>
      <CreateAssessmentModal
        open={isCreateOpen}
        onOpenChange={onOpenChangeCreate}
        defaultSchoolYear={selectedSchoolYear}
        defaultSubject={currentSubjectName}
        availableSchoolYears={schoolYears}
        onCreated={onRefreshAssessments}
      />

      <BulkScoreUploadModal
        open={Boolean(uploadAssessment)}
        onOpenChange={(open) => !open && onCloseUpload()}
        assessment={uploadAssessment}
        onScoresSaved={onRefreshAssessments}
      />

      <CandidateScoreDrawer
        open={Boolean(selectedCandidateId)}
        onOpenChange={(open) => !open && onCloseCandidateDrawer()}
        candidateId={selectedCandidateId}
        onPreviewPdf={onPreviewCandidatePdf}
      />

      <PdfPreviewModal
        open={Boolean(pdfPreviewData)}
        onOpenChange={(open) => !open && onClosePdfPreview()}
        assessmentId={pdfPreviewData?.assessmentId || null}
        candidateId={pdfPreviewData?.candidateId || null}
      />

      <ConfirmDialog
        open={Boolean(emailConfirmData)}
        onOpenChange={(open) => !open && onCloseEmailConfirm()}
        title="Email Grade Reports"
        description={`Send official PDF grade slips via email to all enrolled students with recorded scores for "${emailConfirmData?.title}"?`}
        confirmLabel="Send Emails"
        icon="email"
        isLoading={isEmailLoading}
        onConfirm={onConfirmEmail}
      />

      <DeleteAssessmentModal
        open={Boolean(deleteConfirmData)}
        onOpenChange={(open) => !open && onCloseDeleteConfirm()}
        assessmentTitle={deleteConfirmData?.title || ""}
        isLoading={isDeleteLoading}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}

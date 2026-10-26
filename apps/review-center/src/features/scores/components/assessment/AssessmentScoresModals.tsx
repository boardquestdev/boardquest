import { BulkScoreUploadModal } from "../BulkScoreUploadModal";
import { ManualScoreModal } from "../ManualScoreModal";
import { PdfPreviewModal } from "../PdfPreviewModal";
import { ConfirmDialog } from "@/components/custom/ConfirmDialog";
import { DeleteAssessmentModal } from "../DeleteAssessmentModal";
import type { Assessment } from "../../types";
import type { StudentScoreRow } from "./types";

interface AssessmentScoresModalsProps {
  assessment: Assessment;
  isUploadOpen: boolean;
  onOpenChangeUpload: (open: boolean) => void;
  manualScoreStudent: StudentScoreRow | null;
  onCloseManualScore: () => void;
  pdfPreviewData: { assessmentId: string; candidateId?: string } | null;
  onClosePdfPreview: () => void;
  isEmailDialogOpen: boolean;
  onOpenChangeEmailDialog: (open: boolean) => void;
  isEmailLoading: boolean;
  onConfirmEmail: () => void;
  isDeleteDialogOpen: boolean;
  onOpenChangeDeleteDialog: (open: boolean) => void;
  isDeleteLoading: boolean;
  onConfirmDelete: () => void;
  onRefreshAssessment: () => void;
}

export function AssessmentScoresModals({
  assessment,
  isUploadOpen,
  onOpenChangeUpload,
  manualScoreStudent,
  onCloseManualScore,
  pdfPreviewData,
  onClosePdfPreview,
  isEmailDialogOpen,
  onOpenChangeEmailDialog,
  isEmailLoading,
  onConfirmEmail,
  isDeleteDialogOpen,
  onOpenChangeDeleteDialog,
  isDeleteLoading,
  onConfirmDelete,
  onRefreshAssessment,
}: AssessmentScoresModalsProps) {
  return (
    <>
      <BulkScoreUploadModal
        open={isUploadOpen}
        onOpenChange={onOpenChangeUpload}
        assessment={assessment}
        onScoresSaved={onRefreshAssessment}
      />

      <ManualScoreModal
        open={Boolean(manualScoreStudent)}
        onOpenChange={(open) => !open && onCloseManualScore()}
        assessment={assessment}
        student={manualScoreStudent}
        onScoreSaved={onRefreshAssessment}
      />

      <PdfPreviewModal
        open={Boolean(pdfPreviewData)}
        onOpenChange={(open) => !open && onClosePdfPreview()}
        assessmentId={pdfPreviewData?.assessmentId || null}
        candidateId={pdfPreviewData?.candidateId || null}
      />

      <ConfirmDialog
        open={isEmailDialogOpen}
        onOpenChange={onOpenChangeEmailDialog}
        title="Email Grade Reports"
        description={`Send official PDF grade slips via email to all enrolled students with recorded scores for "${assessment.title}"?`}
        confirmLabel="Send Emails"
        icon="email"
        isLoading={isEmailLoading}
        onConfirm={onConfirmEmail}
      />

      <DeleteAssessmentModal
        open={isDeleteDialogOpen}
        onOpenChange={onOpenChangeDeleteDialog}
        assessmentTitle={assessment.title || ""}
        isLoading={isDeleteLoading}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}

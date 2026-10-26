import EnrollCandidateModal from "../EnrollCandidateModal";
import { CandidateScoreDrawer } from "@/features/scores/components/CandidateScoreDrawer";
import { PdfPreviewModal } from "@/features/scores/components/PdfPreviewModal";
import { ConfirmDialog } from "@/components/custom/ConfirmDialog";
import type { Candidate } from "../../api/useCandidates";

interface StudentModalsProps {
  isSingleModalOpen: boolean;
  onCloseSingleModal: () => void;
  editingCandidate: Candidate | null;
  schoolYear: string;
  existingSchoolYears?: string[];
  scoreCandidateId: string | null;
  onCloseScoreDrawer: () => void;
  pdfPreviewData: { assessmentId: string; candidateId?: string } | null;
  onClosePdfPreview: () => void;
  onPreviewPdf: (assessmentId: string, candidateId: string) => void;
  candidateToDelete: Candidate | null;
  onCloseDeleteDialog: () => void;
  onConfirmDelete: () => void;
  isDeleteLoading: boolean;
}

export function StudentModals({
  isSingleModalOpen,
  onCloseSingleModal,
  editingCandidate,
  schoolYear,
  existingSchoolYears,
  scoreCandidateId,
  onCloseScoreDrawer,
  pdfPreviewData,
  onClosePdfPreview,
  onPreviewPdf,
  candidateToDelete,
  onCloseDeleteDialog,
  onConfirmDelete,
  isDeleteLoading,
}: StudentModalsProps) {
  return (
    <>
      {/* Individual Add/Edit Modal */}
      <EnrollCandidateModal
        isOpen={isSingleModalOpen}
        onClose={onCloseSingleModal}
        initialData={editingCandidate}
        defaultSchoolYear={schoolYear}
        existingSchoolYears={existingSchoolYears}
      />

      {/* Candidate Scores & Grade Transcript Modal */}
      <CandidateScoreDrawer
        open={Boolean(scoreCandidateId)}
        onOpenChange={(open) => !open && onCloseScoreDrawer()}
        candidateId={scoreCandidateId}
        onPreviewPdf={onPreviewPdf}
      />

      {/* PDF Preview Modal */}
      <PdfPreviewModal
        open={Boolean(pdfPreviewData)}
        onOpenChange={(open) => !open && onClosePdfPreview()}
        assessmentId={pdfPreviewData?.assessmentId || null}
        candidateId={pdfPreviewData?.candidateId || null}
      />

      {/* Confirm Delete Student Modal */}
      <ConfirmDialog
        open={Boolean(candidateToDelete)}
        onOpenChange={(open) => !open && onCloseDeleteDialog()}
        title="Remove Enrolled Student"
        description={
          <span>
            Are you sure you want to remove{" "}
            <strong className="text-foreground">
              {candidateToDelete?.name}
            </strong>
            {candidateToDelete?.schoolId
              ? ` (${candidateToDelete.schoolId})`
              : ""}{" "}
            from the directory?
            <br />
            This action will unenroll the candidate from School Year {schoolYear}{" "}
            and remove their associated score records.
          </span>
        }
        confirmLabel="Remove Student"
        cancelLabel="Cancel"
        variant="destructive"
        icon="danger"
        isLoading={isDeleteLoading}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}

import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle } from "lucide-react";
import { useReviewCenterCandidateScores } from "../../api/useReviewCenter";
import {
  type ReviewCenterCandidateScoreModalProps,
  MEDTECH_SUBJECT_WEIGHTS,
  useCandidateGradeSlip,
  CandidateScoreModalHeader,
  MedtechSimulationCard,
  CandidateSubjectPerformanceList,
  PdfGradeSlipDialog,
} from "./candidate-score-modal";

export type { ReviewCenterCandidateScoreModalProps };
export { MEDTECH_SUBJECT_WEIGHTS };

export function ReviewCenterCandidateScoreSheet({
  open,
  onOpenChange,
  candidateId,
  candidateName,
  candidateSchoolId,
  reviewCenterId,
}: ReviewCenterCandidateScoreModalProps) {
  const { data, isLoading, error, refetch } = useReviewCenterCandidateScores(
    candidateId || undefined,
    reviewCenterId
  );

  const {
    pdfPreviewAssessmentId,
    pdfHtml,
    isPdfLoading,
    isEmailPending,
    handleOpenPdfSlip,
    handleSendSingleGradeEmail,
    handlePrintSlip,
    closePdfPreview,
  } = useCandidateGradeSlip(candidateId ?? null);

  if (!candidateId) return null;

  const candidate = data?.candidate;
  const subjectAverages = data?.subjectAverages || [];
  const simulation = data?.boardExamSimulation;
  const hasScores =
    (data?.scores && data.scores.length > 0) ||
    (simulation && (simulation.gwa ?? 0) > 0);

  const displayName = candidate?.name || candidateName || "Student Transcript";

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="w-full data-[side=right]:w-full data-[side=right]:max-w-xl data-[side=right]:sm:max-w-xl data-[side=right]:md:max-w-2xl sm:max-w-xl md:max-w-2xl flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground font-sans"
        >
          {/* Header */}
          <CandidateScoreModalHeader
            displayName={displayName}
            schoolId={candidate?.schoolId || candidateSchoolId}
            email={candidate?.email}
            schoolYear={candidate?.schoolYear}
            companyName={candidate?.companyName}
          />

          <ScrollArea className="flex-1 overflow-y-auto min-h-0">
            <div className="p-4 sm:p-6 space-y-4">
              {isLoading ? (
                <div className="p-12 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="size-6 animate-spin text-primary" />
                  <span className="text-xs">Loading candidate grade history...</span>
                </div>
              ) : error ? (
                <div className="p-8 flex flex-col items-center justify-center gap-3 text-center bg-destructive/10 border border-destructive/20 rounded-md my-4">
                  <AlertCircle className="size-8 text-destructive" />
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      Failed to load student scores
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(error instanceof Error ? error.message : null) ||
                        "Could not retrieve transcript from review center."}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => refetch()}
                    className="h-8 text-xs font-bold"
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* MedTech Board Licensure Rating Simulation Card */}
                  {hasScores && simulation && (
                    <MedtechSimulationCard simulation={simulation} />
                  )}

                  {/* Notice when candidate has 0 scores recorded */}
                  {!hasScores && (
                    <div className="p-4 rounded-md border border-border/70 bg-muted/30 flex items-start gap-3 my-2">
                      <AlertCircle className="size-5 text-warning shrink-0 mt-0.5" />
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p className="font-semibold text-foreground">
                          No assessment scores recorded yet
                        </p>
                        <p>
                          No exams or mock board assessments have been uploaded yet
                          for this candidate at{" "}
                          {candidate?.companyName || "the review center"}. As soon
                          as scores are recorded, board ratings and subject
                          breakdowns will update here automatically.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Subject-by-Subject Performance Cards */}
                  <CandidateSubjectPerformanceList
                    subjectAverages={subjectAverages}
                    isEmailPending={isEmailPending}
                    onOpenPdfSlip={handleOpenPdfSlip}
                    onSendEmail={handleSendSingleGradeEmail}
                  />
                </div>
              )}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* ── Official PDF Grade Slip Preview Dialog ── */}
      <PdfGradeSlipDialog
        open={Boolean(pdfPreviewAssessmentId)}
        onOpenChange={(previewOpen) => !previewOpen && closePdfPreview()}
        pdfHtml={pdfHtml}
        isPdfLoading={isPdfLoading}
        onPrintSlip={handlePrintSlip}
      />
    </>
  );
}

export default ReviewCenterCandidateScoreSheet;
export { ReviewCenterCandidateScoreSheet as ReviewCenterCandidateScoreModal };

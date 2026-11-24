import { FileText, Send } from "lucide-react";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import type { CandidateScoreRecord } from "../../../api/useReviewCenter";
import {
  MEDTECH_SUBJECT_WEIGHTS,
  getScorePercentageColor,
} from "./candidateScoreTypes";

export interface CandidateSubjectCardProps {
  subject: {
    subject: string;
    assessmentsCount: number;
    averagePercentage: number | null;
    scores?: CandidateScoreRecord[];
  };
  isEmailPending: boolean;
  onOpenPdfSlip: (assessmentId: string, candidateId?: string) => void;
  onSendEmail: (assessmentId: string, candidateId?: string) => void;
}

export default function CandidateSubjectCard({
  subject: subj,
  isEmailPending,
  onOpenPdfSlip,
  onSendEmail,
}: CandidateSubjectCardProps) {
  const weight = MEDTECH_SUBJECT_WEIGHTS[subj.subject] || 0.1667;
  const weightPct = (weight * 100).toFixed(0);

  return (
    <AccordionItem
      value={subj.subject}
      className="border border-border rounded-md bg-card/60 px-3.5 data-open:bg-card overflow-hidden transition-colors"
    >
      {/* Subject Trigger Header */}
      <AccordionTrigger className="hover:no-underline py-3 text-left">
        <div className="flex items-center justify-between w-full pr-3 text-left min-w-0">
          <div className="flex flex-col min-w-0 pr-2">
            <div className="text-xs font-bold text-foreground flex items-center gap-2 flex-wrap">
              <span className="truncate">{subj.subject}</span>
              <Badge variant="secondary" className="text-[10px] font-semibold shrink-0">
                PRC: {weightPct}%
              </Badge>
            </div>
            <span className="text-[11px] text-muted-foreground mt-0.5">
              {subj.assessmentsCount} assessment(s) recorded
            </span>
          </div>

          <div className="text-right shrink-0">
            <div className="text-xs font-bold text-foreground">
              {subj.averagePercentage !== null ? (
                <span className={getScorePercentageColor(subj.averagePercentage)}>
                  {subj.averagePercentage.toFixed(1)}%
                </span>
              ) : (
                <span className="text-muted-foreground text-xs font-normal">
                  No scores
                </span>
              )}
            </div>
          </div>
        </div>
      </AccordionTrigger>

      {/* Itemized Assessment History Content */}
      <AccordionContent className="pt-1 pb-3 text-xs">
        {subj.scores && subj.scores.length > 0 ? (
          <div className="border border-border/70 rounded-md overflow-hidden divide-y divide-border/60">
            {subj.scores.map((s) => {
              const hasScore = s.score !== null && s.score !== undefined;
              const assessmentId = s.assessment?.id || s.id;

              return (
                <div
                  key={s.id}
                  className="p-2.5 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-foreground flex items-center gap-1.5 flex-wrap">
                      <span className="truncate">{s.assessment?.title}</span>
                      {s.assessment?.customLabel && (
                        <Badge variant="outline" className="text-[9px] py-0 shrink-0">
                          {s.assessment.customLabel}
                        </Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-2">
                      <span>
                        Score:{" "}
                        <strong>
                          {s.score ?? "—"} / {s.assessment?.maxScore}
                        </strong>
                      </span>
                      {s.percentile !== null && s.percentile !== undefined && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span className="text-primary font-bold">
                            {s.percentile}th Percentile
                          </span>
                        </>
                      )}
                    </div>
                    {s.remarks && (
                      <p className="text-[11px] text-warning italic mt-1 bg-warning/10 px-2 py-0.5 rounded">
                        "{s.remarks}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!hasScore}
                      onClick={() =>
                        onOpenPdfSlip(assessmentId, (s as { candidateId?: string }).candidateId)
                      }
                      title={
                        hasScore
                          ? "View Official Grade Slip"
                          : "Score not recorded"
                      }
                      className="h-7 text-[11px] font-bold text-primary gap-1 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/10"
                    >
                      <FileText className="size-3" aria-hidden="true" />
                      <span>PDF Slip</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!hasScore || isEmailPending}
                      onClick={() =>
                        onSendEmail(assessmentId, (s as { candidateId?: string }).candidateId)
                      }
                      title="Email Grade Slip to Student"
                      className="h-7 text-[11px] font-bold text-primary gap-1 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/10"
                    >
                      <Send className="size-3" aria-hidden="true" />
                      <span>Email</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-3 text-center text-xs text-muted-foreground italic bg-muted/20 rounded-md border border-border/40">
            No exams recorded yet for this subject.
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

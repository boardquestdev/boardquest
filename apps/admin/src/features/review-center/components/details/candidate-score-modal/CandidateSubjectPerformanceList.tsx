import { BookOpen } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import type { CandidateScoreRecord } from "../../../api/useReviewCenter";
import CandidateSubjectCard from "./CandidateSubjectCard";

export interface CandidateSubjectPerformanceListProps {
  subjectAverages: Array<{
    subject: string;
    assessmentsCount: number;
    averagePercentage: number | null;
    scores?: CandidateScoreRecord[];
  }>;
  isEmailPending: boolean;
  onOpenPdfSlip: (assessmentId: string, candidateId?: string) => void;
  onSendEmail: (assessmentId: string, candidateId?: string) => void;
}

export default function CandidateSubjectPerformanceList({
  subjectAverages,
  isEmailPending,
  onOpenPdfSlip,
  onSendEmail,
}: CandidateSubjectPerformanceListProps) {
  // Automatically expand subjects that have assessments recorded
  const defaultExpandedSubjects = subjectAverages
    .filter((s) => s.assessmentsCount > 0)
    .map((s) => s.subject);

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
        <BookOpen className="size-3.5" aria-hidden="true" />
        <span>MedTech Subject Performance &amp; History</span>
      </h4>

      <Accordion
        type="multiple"
        defaultValue={defaultExpandedSubjects}
        className="space-y-2.5"
      >
        {subjectAverages.map((subj) => (
          <CandidateSubjectCard
            key={subj.subject}
            subject={subj}
            isEmailPending={isEmailPending}
            onOpenPdfSlip={onOpenPdfSlip}
            onSendEmail={onSendEmail}
          />
        ))}
      </Accordion>
    </div>
  );
}

import { ArrowRight, Eye, Send, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Assessment } from "../../types";

interface SubjectAssessmentCardProps {
  assessment: Assessment;
  onClick: () => void;
  onPreviewPdf: (assessmentId: string) => void;
  onEmailReports: (assessmentId: string, title: string) => void;
  onDeleteAssessment: (assessmentId: string, title: string) => void;
  isEmailPending?: boolean;
}

export function SubjectAssessmentCard({
  assessment,
  onClick,
  onPreviewPdf,
  onEmailReports,
  onDeleteAssessment,
  isEmailPending = false,
}: SubjectAssessmentCardProps) {
  const hasScores =
    (assessment._count?.scores ?? 0) > 0 ||
    (assessment.passCount || 0) + (assessment.failCount || 0) > 0;

  return (
    <Card
      onClick={onClick}
      className="group bg-card border-border hover:border-primary hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
    >
      <CardHeader className="p-4 pb-2 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Badge
            variant="secondary"
            className="font-bold text-[10px] bg-primary/10 text-primary border-primary/20"
          >
            {assessment.subject}
          </Badge>
          {assessment.customLabel && (
            <Badge variant="outline" className="text-[10px] font-semibold">
              {assessment.customLabel}
            </Badge>
          )}
        </div>

        <div>
          <CardTitle className="text-base font-extrabold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {assessment.title}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-0.5">
            Max: <strong>{assessment.maxScore} pts</strong> • Passing:{" "}
            <strong>
              {assessment.passingScore} pts ({assessment.passingRate}%)
            </strong>
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-0 space-y-3">
        {/* Cohort Stats Mini Box */}
        <div className="bg-muted/40 rounded-xl p-2.5 grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-muted-foreground">
              Mean
            </span>
            <p className="font-extrabold text-foreground">
              {assessment.meanScore !== null && assessment.meanScore !== undefined
                ? assessment.meanScore.toFixed(1)
                : "—"}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-muted-foreground">
              Median
            </span>
            <p className="font-extrabold text-foreground">
              {assessment.medianScore !== null &&
              assessment.medianScore !== undefined
                ? assessment.medianScore.toFixed(1)
                : "—"}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-muted-foreground">
              Pass / Fail
            </span>
            <p className="font-extrabold text-foreground">
              <span className="text-green-600">{assessment.passCount}</span> /{" "}
              <span className="text-red-500">{assessment.failCount}</span>
            </p>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-border">
          <div className="flex items-center gap-1 text-xs font-bold text-primary group-hover:translate-x-0.5 transition-transform">
            <span>View &amp; Upload Scores</span>
            <ArrowRight className="size-3.5" />
          </div>

          <div
            className="flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="outline"
              size="sm"
              disabled={!hasScores}
              onClick={() => onPreviewPdf(assessment.id)}
              title={
                hasScores
                  ? "Preview Official Student PDF Grade Slip"
                  : "Upload scores first to preview PDF grade slip"
              }
              className="h-7 px-2 text-xs font-bold text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Eye className="size-3.5" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasScores || isEmailPending}
              onClick={() => onEmailReports(assessment.id, assessment.title)}
              title={
                hasScores
                  ? "Email Grade Reports to Students"
                  : "Upload scores first to email reports"
              }
              className="h-7 px-2 text-xs font-bold text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="size-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDeleteAssessment(assessment.id, assessment.title)}
              className="h-7 px-2 text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

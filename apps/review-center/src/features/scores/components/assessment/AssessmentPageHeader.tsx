import {
  ArrowLeft,
  Calendar,
  Award,
  CheckCircle2,
  Upload,
  ChevronDown,
  Eye,
  Send,
  Download,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Assessment } from "../../types";

interface AssessmentPageHeaderProps {
  assessment: Assessment;
  activeSubjectName: string;
  hasScores: boolean;
  isEmailPending?: boolean;
  onBack: () => void;
  onUploadOpen: () => void;
  onPreviewPdf: () => void;
  onEmailReports: () => void;
  onDownloadTemplate: () => void;
  onDeleteAssessment: () => void;
}

export function AssessmentPageHeader({
  assessment,
  activeSubjectName,
  hasScores,
  isEmailPending = false,
  onBack,
  onUploadOpen,
  onPreviewPdf,
  onEmailReports,
  onDownloadTemplate,
  onDeleteAssessment,
}: AssessmentPageHeaderProps) {
  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-border">
      {/* Left: Info Cluster */}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all shadow-xs shrink-0 cursor-pointer mt-0.5"
          title="Back to Subject"
        >
          <ArrowLeft className="size-4" />
        </button>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-foreground tracking-tight capitalize">
              {assessment.title}
            </h1>
            <Badge
              variant="outline"
              className="font-bold text-xs bg-primary/10 text-primary border-primary/20"
            >
              {activeSubjectName}
            </Badge>
            {assessment.customLabel && (
              <Badge
                variant="secondary"
                className="font-semibold text-xs tracking-wide"
              >
                {assessment.customLabel}
              </Badge>
            )}
          </div>

          {/* Assessment Key Parameters Bar */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-muted-foreground/70" />
              <span>S.Y. {assessment.schoolYear}</span>
            </span>
            <span className="text-border">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="size-3.5 text-muted-foreground/70" />
              <span>
                Max Score:{" "}
                <strong className="text-foreground font-bold">
                  {assessment.maxScore} pts
                </strong>
              </span>
            </span>
            <span className="text-border">•</span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-green-600 dark:text-green-400" />
              <span>
                Passing Cutoff:{" "}
                <strong className="text-foreground font-bold">
                  {assessment.passingScore} pts
                </strong>{" "}
                ({assessment.passingRate}%)
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Right: Actions Cluster */}
      <div className="flex items-center gap-2 self-start xl:self-center shrink-0">
        <Button
          onClick={onUploadOpen}
          className="font-bold gap-1.5 shadow-sm text-xs h-9 px-4 cursor-pointer"
        >
          <Upload className="size-3.5" />
          <span>Upload</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="font-bold gap-1.5 text-xs h-9 px-3 bg-card hover:bg-muted text-foreground cursor-pointer shadow-xs"
            >
              <span>Actions</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 font-sans">
            <DropdownMenuItem
              disabled={!hasScores}
              onClick={onPreviewPdf}
              className="gap-2 text-xs font-semibold cursor-pointer disabled:opacity-40"
            >
              <Eye className="size-3.5 text-primary" />
              <span>Preview PDF Grade Slip</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              disabled={!hasScores || isEmailPending}
              onClick={onEmailReports}
              className="gap-2 text-xs font-semibold cursor-pointer disabled:opacity-40"
            >
              <Send className="size-3.5 text-blue-600" />
              <span>Email Students</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={onDownloadTemplate}
              className="gap-2 text-xs font-semibold cursor-pointer"
            >
              <Download className="size-3.5 text-muted-foreground" />
              <span>Download Roster CSV</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={onDeleteAssessment}
              className="gap-2 text-xs font-semibold text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              <span>Delete Assessment</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

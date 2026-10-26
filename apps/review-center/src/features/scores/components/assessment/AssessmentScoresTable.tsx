import { Search, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AssessmentScoreTableRow } from "./AssessmentScoreTableRow";
import type { StudentScoreRow } from "./types";
import type { Assessment } from "../../types";

interface AssessmentScoresTableProps {
  assessment: Assessment;
  studentRows: StudentScoreRow[];
  hasScores: boolean;
  enrolledCandidatesCount: number;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  onDownloadTemplate: () => void;
  onUploadOpen: () => void;
  onEditScore: (student: StudentScoreRow) => void;
  onPreviewPdf: (candidateId: string) => void;
}

export function AssessmentScoresTable({
  assessment,
  studentRows,
  hasScores,
  enrolledCandidatesCount,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onDownloadTemplate,
  onUploadOpen,
  onEditScore,
  onPreviewPdf,
}: AssessmentScoresTableProps) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-sm space-y-4">
      {/* Table Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search candidate name, ID, or email..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="w-full sm:w-44 text-xs font-bold bg-muted/40">
              <SelectValue placeholder="Filter Students" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">
                All Students ({enrolledCandidatesCount})
              </SelectItem>
              <SelectItem value="RECORDED">Scored Only</SelectItem>
              <SelectItem value="NOT_RECORDED">Unrecorded Only</SelectItem>
              <SelectItem value="PASSED">
                Passed (&#8805; {assessment.passingRate}%)
              </SelectItem>
              <SelectItem value="FAILED">
                Failed (&lt; {assessment.passingRate}%)
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={onDownloadTemplate}
            className="text-xs font-bold gap-1.5 cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Roster CSV</span>
          </Button>
        </div>
      </div>

      {/* Table Content */}
      {!hasScores && studentRows.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-border rounded-xl bg-muted/20">
          <div className="p-3 bg-muted w-fit mx-auto rounded-full text-muted-foreground mb-3">
            <Upload className="size-6 text-primary" />
          </div>
          <h3 className="text-sm font-bold text-foreground">
            No Scores Recorded Yet
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Upload scores from a CSV roster or paste directly from Google Sheets
            / Excel.
          </p>
          <Button
            onClick={onUploadOpen}
            size="sm"
            className="mt-4 font-bold gap-1.5 cursor-pointer"
          >
            <Upload className="size-4" />
            <span>Upload Student Scores</span>
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-muted/60 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Candidate ID</th>
                <th className="py-3 px-4">Score (/{assessment.maxScore})</th>
                <th className="py-3 px-4">Percentage</th>
                <th className="py-3 px-4">Percentile</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 font-medium">
              {studentRows.map((row) => (
                <AssessmentScoreTableRow
                  key={row.candidateId}
                  row={row}
                  passingRate={assessment.passingRate}
                  onEditScore={onEditScore}
                  onPreviewPdf={onPreviewPdf}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

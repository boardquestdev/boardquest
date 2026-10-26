import { PenLine, Plus, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { StudentScoreRow } from "./types";

interface AssessmentScoreTableRowProps {
  row: StudentScoreRow;
  passingRate: number;
  onEditScore: (student: StudentScoreRow) => void;
  onPreviewPdf: (candidateId: string) => void;
}

export function AssessmentScoreTableRow({
  row,
  passingRate,
  onEditScore,
  onPreviewPdf,
}: AssessmentScoreTableRowProps) {
  const isPassed =
    row.percentage !== null && row.percentage >= (passingRate || 75);

  return (
    <tr className="hover:bg-muted/30 transition-colors">
      <td className="py-3 px-4">
        <p className="font-bold text-foreground">{row.name}</p>
        <p className="text-[11px] text-muted-foreground">{row.email}</p>
      </td>

      <td className="py-3 px-4 font-mono text-muted-foreground">
        {row.schoolId}
      </td>

      <td className="py-3 px-4">
        {row.score !== null ? (
          <button
            type="button"
            onClick={() => onEditScore(row)}
            title="Click to edit score"
            className="font-black text-foreground text-sm hover:text-primary transition-colors inline-flex items-center gap-1.5 group/score cursor-pointer"
          >
            <span>{row.score}</span>
            <PenLine className="size-3 text-muted-foreground opacity-0 group-hover/score:opacity-100 transition-opacity" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onEditScore(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border border-dashed border-primary/40 text-primary hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <Plus className="size-3" />
            <span>Enter Score</span>
          </button>
        )}
      </td>

      <td className="py-3 px-4 font-bold">
        {row.percentage !== null ? `${row.percentage.toFixed(1)}%` : "—"}
      </td>

      <td className="py-3 px-4 font-semibold text-purple-600 dark:text-purple-400">
        {row.percentile !== null ? `${row.percentile.toFixed(1)}th` : "—"}
      </td>

      <td className="py-3 px-4">
        {row.score !== null ? (
          <Badge
            variant="secondary"
            className={`text-[10px] font-extrabold ${
              isPassed ? "bg-green-600 text-white" : "bg-red-600 text-white"
            }`}
          >
            {isPassed ? "PASSED" : "FAILED"}
          </Badge>
        ) : (
          <span className="text-muted-foreground text-[11px]">—</span>
        )}
      </td>

      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditScore(row)}
            title={row.score !== null ? "Edit Score" : "Record Score"}
            className="h-7 px-2 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <PenLine className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={row.score === null}
            onClick={() => onPreviewPdf(row.candidateId)}
            title={row.score !== null ? "View PDF Slip" : "No score recorded"}
            className="h-7 px-2 text-xs font-bold text-primary disabled:opacity-30 cursor-pointer"
          >
            <FileText className="size-3.5" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

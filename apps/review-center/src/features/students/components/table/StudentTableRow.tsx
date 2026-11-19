import { CheckCircle2, GraduationCap, Edit3, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
import type { Candidate } from "../../api/useCandidates";

interface StudentTableRowProps {
  candidate: Candidate;
  onViewScores: (candidateId: string) => void;
  onEdit: (candidate: Candidate) => void;
  onDelete: (candidate: Candidate) => void;
}

export function StudentTableRow({
  candidate,
  onViewScores,
  onEdit,
  onDelete,
}: StudentTableRowProps) {
  const initials = candidate.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <TableRow className="hover:bg-accent/40 dark:hover:bg-accent/30 transition-colors group">
      {/* Student Info */}
      <TableCell className="px-4 py-3 min-w-[200px]">
        <button
          type="button"
          onClick={() => onViewScores(candidate.id)}
          className="flex items-center gap-2.5 text-left cursor-pointer group/student w-fit"
          title="Click to view student scores & grade breakdown"
        >
          <Avatar className="size-8 rounded-md border border-border shrink-0 group-hover/student:border-primary/50 transition-colors">
            <AvatarFallback className="rounded-md bg-primary/10 text-primary font-bold text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-foreground group-hover/student:text-primary transition-colors truncate">
              {candidate.name}
            </span>
            <span className="text-[10.5px] text-muted-foreground truncate">
              {candidate.email}
            </span>
          </div>
        </button>
      </TableCell>

      {/* Student ID */}
      <TableCell className="px-4 py-3 font-mono text-[11.5px] text-foreground font-semibold">
        {candidate.schoolId || "—"}
      </TableCell>

      {/* Status */}
      <TableCell className="px-4 py-3">
        {candidate.status === "COMPLETED" ? (
          <Badge
            variant="muted"
            className="text-[10px] font-bold px-2 py-0.5"
          >
            Completed
          </Badge>
        ) : (
          <Badge
            variant="success"
            className="text-[10px] font-bold gap-1 px-2 py-0.5"
          >
            <CheckCircle2 size={10} /> Enrolled
          </Badge>
        )}
      </TableCell>

      {/* Actions */}
      <TableCell className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onViewScores(candidate.id)}
            className="size-7 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
            title="View Scores & Grades"
          >
            <GraduationCap size={14} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onEdit(candidate)}
            className="size-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Edit Student"
          >
            <Edit3 size={13} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(candidate)}
            className="size-7 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
            title="Delete Student"
          >
            <Trash2 size={13} />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

import { Zap, Gamepad2, Calendar } from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ReviewCenterCandidateItem } from "../../../api/useReviewCenter";
import { formatEnrolledDate } from "./studentsTabTypes";
import { ReviewCenterStudentsTableActionsDropdown } from "./ReviewCenterStudentsTableActionsDropdown";

export interface ReviewCenterStudentRowProps {
  candidate: ReviewCenterCandidateItem;
  onSelectCandidateForScores: (candidate: ReviewCenterCandidateItem) => void;
}

export default function ReviewCenterStudentRow({
  candidate,
  onSelectCandidateForScores,
}: ReviewCenterStudentRowProps) {
  const isPlayingGame = Boolean(
    candidate.studentId || candidate.studentDetails
  );
  const details = candidate.studentDetails;
  const initials = candidate.name
    ? candidate.name
        .trim()
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "ST";

  const status = (candidate.status || "ENROLLED").toUpperCase();
  const isSuccess = status === "COMPLETED" || status === "ACTIVE";

  return (
    <TableRow className="hover:bg-muted/40 transition-colors group border-b border-foreground/10">
      {/* Candidate Profile */}
      <TableCell className="py-2.5 px-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-8 rounded-full border border-border bg-muted/50 shrink-0">
            <AvatarFallback className="text-xs font-semibold uppercase text-muted-foreground bg-muted/60">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <button
              type="button"
              onClick={() => onSelectCandidateForScores(candidate)}
              className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[200px] cursor-pointer"
              title="View review center scores & transcript"
            >
              {candidate.name}
            </button>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground truncate max-w-[220px]">
              <span className="truncate">{candidate.email}</span>
              {candidate.schoolId && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="font-mono text-muted-foreground/80 shrink-0">
                    {candidate.schoolId}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </TableCell>

      {/* School Year */}
      <TableCell className="hidden sm:table-cell py-2.5 px-4">
        <Badge variant="secondary">
          S.Y. {candidate.schoolYear || "2026-2027"}
        </Badge>
      </TableCell>

      {/* BoardQuest Game Status */}
      <TableCell className="hidden sm:table-cell py-2.5 px-4">
        {isPlayingGame && details ? (
          <div className="flex items-center gap-1.5">
            <Badge variant="warning-light" className="gap-1">
              <Zap className="size-3 fill-warning text-warning" aria-hidden="true" />
              <span>Lvl {details.level || 1}</span>
            </Badge>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {details.xp || 0} XP
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Gamepad2 className="size-3.5 text-muted-foreground/60" aria-hidden="true" />
            <span className="text-xs italic">Not in Game Yet</span>
          </div>
        )}
      </TableCell>

      {/* Enrollment Status */}
      <TableCell className="hidden sm:table-cell py-2.5 px-4">
        <Badge variant={isSuccess ? "success-light" : "info-light"}>
          {status}
        </Badge>
      </TableCell>

      {/* Enrolled Date */}
      <TableCell className="hidden sm:table-cell py-2.5 px-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="size-3 text-muted-foreground/70" aria-hidden="true" />
          <span>{formatEnrolledDate(candidate.enrolledAt || candidate.createdAt)}</span>
        </div>
      </TableCell>

      {/* Actions */}
      <TableCell className="py-2.5 px-4 text-right">
        <div className="flex items-center justify-end">
          <ReviewCenterStudentsTableActionsDropdown
            candidate={candidate}
            onSelectCandidateForScores={onSelectCandidateForScores}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

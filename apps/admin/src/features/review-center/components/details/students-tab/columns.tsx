import type { ColumnDef } from "@tanstack/react-table";
import { Zap, Gamepad2, Calendar } from "lucide-react";
import type { ReviewCenterCandidateItem } from "../../../api/useReviewCenter";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DataGridColumnHeader } from "@/components/reui/data-grid/data-grid-column-header";
import { formatEnrolledDate } from "./studentsTabTypes";
import { ReviewCenterStudentsTableActionsDropdown } from "./ReviewCenterStudentsTableActionsDropdown";

export interface GetReviewCenterStudentsColumnsOptions {
  onSelectCandidateForScores: (candidate: ReviewCenterCandidateItem) => void;
}

export function getReviewCenterStudentsColumns({
  onSelectCandidateForScores,
}: GetReviewCenterStudentsColumnsOptions): ColumnDef<ReviewCenterCandidateItem>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Student Candidate" />
      ),
      cell: ({ row }) => {
        const candidate = row.original;
        const initials = candidate.name
          ? candidate.name
              .trim()
              .split(" ")
              .slice(0, 2)
              .map((n) => n[0])
              .join("")
              .toUpperCase()
          : "ST";

        return (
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
        );
      },
    },
    {
      accessorKey: "schoolYear",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="School Year" />
      ),
      cell: ({ row }) => {
        const candidate = row.original;
        return (
          <Badge variant="secondary">
            S.Y. {candidate.schoolYear || "2026-2027"}
          </Badge>
        );
      },
    },
    {
      id: "gameStatus",
      accessorFn: (row) =>
        row.studentId || row.studentDetails ? "REGISTERED" : "UNREGISTERED",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="BoardQuest Game Status" />
      ),
      cell: ({ row }) => {
        const candidate = row.original;
        const isPlayingGame = Boolean(
          candidate.studentId || candidate.studentDetails
        );
        const details = candidate.studentDetails;

        if (isPlayingGame && details) {
          return (
            <div className="flex items-center gap-1.5">
              <Badge variant="warning-light" className="gap-1">
                <Zap className="size-3 fill-warning text-warning" aria-hidden="true" />
                <span>Lvl {details.level || 1}</span>
              </Badge>
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                {details.xp || 0} XP
              </span>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Gamepad2 className="size-3.5 text-muted-foreground/60" aria-hidden="true" />
            <span className="text-xs italic">Not in Game Yet</span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Enrollment Status" />
      ),
      cell: ({ row }) => {
        const status = (row.original.status || "ENROLLED").toUpperCase();
        const isSuccess = status === "COMPLETED" || status === "ACTIVE";

        return (
          <Badge variant={isSuccess ? "success-light" : "info-light"}>
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "enrolledAt",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Enrolled Date" />
      ),
      cell: ({ row }) => {
        const candidate = row.original;
        const dateStr = formatEnrolledDate(candidate.enrolledAt || candidate.createdAt);

        return (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3 text-muted-foreground/70" aria-hidden="true" />
            <span>{dateStr}</span>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => (
        <span className="text-right block select-none">Actions</span>
      ),
      cell: ({ row }) => {
        const candidate = row.original;
        return (
          <div className="flex items-center justify-end">
            <ReviewCenterStudentsTableActionsDropdown
              candidate={candidate}
              onSelectCandidateForScores={onSelectCandidateForScores}
            />
          </div>
        );
      },
    },
  ];
}

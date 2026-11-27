import { Link, useNavigate } from "react-router-dom";
import { Eye, UserCheck, AlertTriangle, CheckCircle2, Mail, Clock, MoreHorizontal } from "lucide-react";
import type { Student } from "@/features/students";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableRow, TableCell } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import useRoleFlags from "@/hooks/useRoleFlags";
import { cn } from "@/lib/utils";
import { getStudentInitials } from "@/utils/studentUtils";

interface StudentTableRowProps {
  student: Student & {
    avgAccuracy?: number;
    isFailing?: boolean;
    activeGuidance?: any;
  };
  onAssignGuidance?: (student: any) => void;
  onReachOut?: (student: any) => void;
  canSelect?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export default function StudentTableRow({
  student,
  onAssignGuidance,
  onReachOut,
  canSelect = false,
  isSelected = false,
  onToggleSelect,
}: StudentTableRowProps) {
  const navigate = useNavigate();
  const { isAdminOrSuperAdmin, isTeamLead, currentUser, isTeacher } = useRoleFlags();

  const activeGuidance =
    student.activeGuidance ||
    (student.guidanceAssignments || []).find(
      (g: any) =>
        String(g.status).toUpperCase() === "PENDING" ||
        String(g.status).toUpperCase() === "IN_PROGRESS"
    );
  const isAlreadyAssigned = Boolean(activeGuidance);

  const isMyAdvisee = Boolean(
    isTeacher &&
      currentUser?.id &&
      (activeGuidance?.advisorId === currentUser.id ||
        activeGuidance?.advisor?.id === currentUser.id)
  );

  const contactRecency = (() => {
    if (!student.lastContactedAt) return null;
    const diffDays = Math.floor(
      (new Date().getTime() - new Date(student.lastContactedAt).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    if (diffDays === 0)
      return {
        label: "Contacted today",
        color: "text-emerald-600 dark:text-emerald-400 font-semibold",
      };
    if (diffDays === 1)
      return {
        label: "1d ago",
        color: "text-emerald-600 dark:text-emerald-400 font-medium",
      };
    if (diffDays < 7)
      return {
        label: `${diffDays}d ago`,
        color: "text-emerald-600 dark:text-emerald-400 font-medium",
      };
    if (diffDays < 14)
      return {
        label: `${diffDays}d ago`,
        color: "text-amber-600 dark:text-amber-400 font-medium",
      };
    return {
      label: `Overdue (${diffDays}d)`,
      color: "text-rose-600 dark:text-rose-400 font-bold",
    };
  })();

  const canAssignGuidance =
    (isAdminOrSuperAdmin || isTeamLead) &&
    !isAlreadyAssigned &&
    !!onAssignGuidance;

  return (
    <TableRow
      onClick={() => navigate(`/student-management/${student.id}`)}
      className={cn(
        "hover:bg-muted/50 transition-colors group border-b border-foreground/10 cursor-pointer",
        isSelected && "bg-muted/40"
      )}
    >
      {canSelect && (
        <TableCell
          className="w-10 py-2.5 px-4 text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            checked={!!isSelected}
            disabled={isAlreadyAssigned}
            onCheckedChange={() => onToggleSelect?.(student.id)}
            aria-label={`Select ${student.name}`}
            title={
              isAlreadyAssigned
                ? `Student is already assigned to ${activeGuidance?.advisor?.name || "an advisor"} for guidance`
                : `Select ${student.name}`
            }
          />
        </TableCell>
      )}

      {/* Student Profile */}
      <TableCell className="py-2.5 px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="size-7 border border-primary/20 shrink-0">
            <AvatarFallback className="font-bold text-[10px] bg-primary/10 text-primary uppercase">
              {getStudentInitials(student)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link
                to={`/student-management/${student.id}`}
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-foreground text-xs group-hover:text-primary transition-colors truncate max-w-[160px] hover:underline"
              >
                {student.name}
              </Link>
              {isMyAdvisee ? (
                <Badge
                  variant="outline"
                  className="text-[9px] px-1.5 py-0 font-semibold bg-primary/10 text-primary border-primary/30"
                  title="Your assigned advisee for academic guidance"
                >
                  My Advisee
                </Badge>
              ) : activeGuidance ? (
                <Badge
                  variant="secondary"
                  className="text-[9px] px-1.5 py-0 font-medium"
                  title={
                    activeGuidance.advisor?.name
                      ? `Assigned to ${activeGuidance.advisor.name} (${activeGuidance.status})`
                      : "Assigned for academic guidance"
                  }
                >
                  Guided
                </Badge>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium truncate max-w-[180px]">
              <span className="truncate">{student.email}</span>
              {contactRecency ? (
                <>
                  <span className="opacity-40">&bull;</span>
                  <span
                    className={`text-[9px] shrink-0 ${contactRecency.color}`}
                    title={`Last advisor email: ${new Date(student.lastContactedAt!).toLocaleDateString()}`}
                  >
                    {contactRecency.label}
                  </span>
                </>
              ) : activeGuidance ? (
                <>
                  <span className="opacity-40">&bull;</span>
                  <span
                    className="text-[9px] shrink-0 text-amber-600 dark:text-amber-400 font-semibold"
                    title="Student is assigned to guidance but has not received an outreach message yet"
                  >
                    Needs outreach
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </TableCell>

      {/* Academic Standing */}
      <TableCell className="py-2.5 px-3">
        {student.academicStanding === "FAILING" || student.isFailing ? (
          <Badge
            variant="destructive-light"
            className="text-[10px] font-semibold gap-1 shrink-0"
            title={
              student.conditionFailed && student.conditionFailedSubjects && student.conditionFailedSubjects.length > 0
                ? `PRC Condition Rule Failed (<50% in subjects: ${student.conditionFailedSubjects.join(", ")}) · Overall GWA: ${student.avgAccuracy ?? 0}%`
                : student.failingSubjects && student.failingSubjects.length > 0
                ? `Failing benchmark (<75% GWA) · Below passing: ${student.failingSubjects.join(", ")} · Overall GWA: ${student.avgAccuracy ?? 0}%`
                : `Failing benchmark (<75% GWA) · Overall GWA: ${student.avgAccuracy ?? 0}%`
            }
          >
            <AlertTriangle className="size-3 text-destructive" />
            <span>Failing · {student.avgAccuracy ?? 0}%</span>
          </Badge>
        ) : student.academicStanding === "PASSING" ? (
          <Badge
            variant="success-light"
            className="text-[10px] font-semibold gap-1 shrink-0"
            title={`Passing benchmark (≥75% GWA, all curriculum subjects ≥50%) · Overall GWA: ${student.avgAccuracy ?? 0}%`}
          >
            <CheckCircle2 className="size-3 text-emerald-500" />
            <span>Passing · {student.avgAccuracy ?? 0}%</span>
          </Badge>
        ) : (
          <span
            className="text-[10px] text-muted-foreground/60 italic font-medium cursor-default"
            title="No subject activity recorded yet"
          >
            Untested
          </span>
        )}
      </TableCell>

      {/* Calendar Pace */}
      <TableCell className="py-2.5 px-3">
        {student.calendarPace?.status === "ON_TRACK" && (
          <Badge
            variant="success-light"
            className="text-[10px] font-semibold shrink-0"
            title={
              student.calendarPace.activeSubject
                ? `${student.calendarPace.activeSubject}: ${student.calendarPace.actualPercent}% completed`
                : "On track with target study calendar"
            }
          >
            On Track
          </Badge>
        )}
        {student.calendarPace?.status === "BEHIND" && (
          <Badge
            variant="warning-light"
            className="text-[10px] font-semibold shrink-0"
            title={
              student.calendarPace.activeSubject
                ? `${student.calendarPace.activeSubject}: ${student.calendarPace.actualPercent}% actual vs ${student.calendarPace.expectedPercent}% expected`
                : `Behind schedule by ${student.calendarPace.lagPercent}%`
            }
          >
            Behind ({student.calendarPace.lagPercent}%)
          </Badge>
        )}
        {student.calendarPace?.status === "CRITICAL" && (
          <Badge
            variant="destructive-light"
            className="text-[10px] font-semibold shrink-0"
            title={
              student.calendarPace.activeSubject
                ? `Overdue in ${student.calendarPace.activeSubject} (Lagging by ${student.calendarPace.lagPercent}%)`
                : `Critical schedule lag of ${student.calendarPace.lagPercent}%`
            }
          >
            Critical Lag ({student.calendarPace.lagPercent}%)
          </Badge>
        )}
        {(!student.calendarPace || student.calendarPace.status === "NOT_SCHEDULED") && (
          <span className="text-[10px] text-muted-foreground/60 italic font-medium">
            Unscheduled
          </span>
        )}
      </TableCell>

      {/* Engagement Cadence */}
      <TableCell className="py-2.5 px-3">
        {student.engagement?.status === "ACTIVE" && (
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10.5px] font-semibold text-foreground">
                {student.engagement.daysSinceLastActive === 0 ? "Active Today" : `${student.engagement.daysSinceLastActive}d ago`}
              </span>
            </div>
            <span className="text-[9.5px] text-muted-foreground">
              {student.engagement.weeklyAttemptCount} drills this wk
            </span>
          </div>
        )}
        {student.engagement?.status === "LOW_CADENCE" && (
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-amber-500" />
              <span className="text-[10.5px] font-semibold text-amber-600 dark:text-amber-400">
                {student.engagement.daysSinceLastActive}d inactive
              </span>
            </div>
            <span className="text-[9.5px] text-muted-foreground">
              Low recent cadence
            </span>
          </div>
        )}
        {student.engagement?.status === "DORMANT" && (
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-rose-500" />
              <span className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
                Dormant ({student.engagement.daysSinceLastActive}d+)
              </span>
            </div>
            <span className="text-[9.5px] text-rose-500/80">
              Zero study activity
            </span>
          </div>
        )}
        {!student.engagement && (
          <span className="text-[10px] text-muted-foreground/60 italic">No activity</span>
        )}
      </TableCell>

      {/* Actions */}
      <TableCell
        className="py-2.5 px-4 text-right whitespace-nowrap"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label={`Actions for ${student.name}`}
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 text-xs">
              <DropdownMenuItem
                onClick={() => navigate(`/student-management/${student.id}`)}
                className="cursor-pointer gap-2 text-xs"
              >
                <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>View details</span>
              </DropdownMenuItem>

              {canAssignGuidance ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onAssignGuidance?.(student)}
                    className="cursor-pointer gap-2 text-xs"
                  >
                    <UserCheck className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    <span>{student.isFailing ? "Assign intervention" : "Assign guidance"}</span>
                  </DropdownMenuItem>
                </>
              ) : (isAdminOrSuperAdmin || isTeamLead) && isAlreadyAssigned ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled
                    className="gap-2 text-xs text-muted-foreground/60 cursor-not-allowed"
                  >
                    <UserCheck className="size-3.5" aria-hidden="true" />
                    <span>Guidance assigned</span>
                  </DropdownMenuItem>
                </>
              ) : null}

              {onReachOut && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onReachOut(student)}
                    className="cursor-pointer gap-2 text-xs"
                  >
                    <Mail className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    <span>Reach out</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}

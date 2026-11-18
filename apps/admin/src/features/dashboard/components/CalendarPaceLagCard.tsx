import { useState, useMemo } from "react";
import {
  CalendarClock,
  CheckCircle2,
  AlertOctagon,
  TrendingDown,
  Target,
  Clock,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useStudents } from "@/features/students/api/useStudent";
import type { Student } from "@/features/students/types/types";
import {
  WatchlistCard,
  WatchlistCardItem,
} from "./WatchlistCard";

interface CalendarPaceLagCardProps {
  onInterveneClick?: (student: Student) => void;
  limit?: number;
  viewLink?: string;
  viewLabel?: string;
}

type PaceTabKey = "ON_TRACK" | "BEHIND" | "UNSCHEDULED";

export function CalendarPaceLagCard({
  onInterveneClick: _onInterveneClick,
  limit = 4,
  viewLink = "/student-management?tab=BEHIND",
  viewLabel = "View",
}: CalendarPaceLagCardProps) {
  const [activeTab, setActiveTab] = useState<PaceTabKey>("ON_TRACK");

  const paceStatusParam =
    activeTab === "UNSCHEDULED" ? "NOT_SCHEDULED" : activeTab;

  const { data, isLoading } = useStudents({
    paceStatus: paceStatusParam,
    take: 50,
  });

  const students = useMemo(() => data?.students || [], [data?.students]);
  const summary = data?.summary;

  const onTrackCount = useMemo(
    () =>
      summary?.onTrack ??
      (activeTab === "ON_TRACK" ? (data?.total ?? students.length) : 0),
    [summary?.onTrack, activeTab, data?.total, students.length],
  );

  const behindCount = useMemo(
    () =>
      summary?.behind ??
      (activeTab === "BEHIND" ? (data?.total ?? students.length) : 0),
    [summary?.behind, activeTab, data?.total, students.length],
  );

  const unscheduledCount = useMemo(() => {
    if (summary) {
      return Math.max(
        0,
        (summary.total || 0) - (summary.onTrack || 0) - (summary.behind || 0),
      );
    }
    return activeTab === "UNSCHEDULED" ? (data?.total ?? students.length) : 0;
  }, [summary, activeTab, data?.total, students.length]);

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const pace = s.calendarPace;
        if (activeTab === "ON_TRACK") {
          return pace?.status === "ON_TRACK";
        }
        if (activeTab === "BEHIND") {
          return (
            pace?.status === "BEHIND" ||
            pace?.status === "CRITICAL" ||
            (pace?.lagPercent ?? 0) < 0
          );
        }
        if (activeTab === "UNSCHEDULED") {
          return !pace || pace.status === "NOT_SCHEDULED";
        }
        return true;
      })
      .sort((a, b) => {
        if (activeTab === "BEHIND") {
          const lagA = a.calendarPace?.lagPercent ?? 0;
          const lagB = b.calendarPace?.lagPercent ?? 0;
          return lagA - lagB;
        }
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      });
  }, [students, activeTab]);

  const displayStudents = useMemo(
    () => filteredStudents.slice(0, limit),
    [filteredStudents, limit],
  );

  return (
    <WatchlistCard
      icon={CalendarClock}
      iconBgClassName="bg-orange-500/10 text-orange-600 dark:text-orange-400"
      title="Milestone Pacing Alerts"
      viewLink={viewLink}
      viewLabel={viewLabel}
      headerControl={
        <Select
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as PaceTabKey)}
        >
          <SelectTrigger
            size="sm"
            className="h-6 text-xs px-2 gap-1 border-border/80 bg-muted/40 font-medium shrink-0 cursor-pointer"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="ON_TRACK" className="text-xs cursor-pointer">
              On Track
            </SelectItem>
            <SelectItem value="BEHIND" className="text-xs cursor-pointer">
              Behind 
            </SelectItem>
            <SelectItem value="UNSCHEDULED" className="text-xs cursor-pointer">
              Unscheduled 
            </SelectItem>
          </SelectContent>
        </Select>
      }
      headerLink={{
        to: "/student-management",
        label: "Roster",
      }}
      isLoading={isLoading}
      isEmpty={displayStudents.length === 0}
      emptyState={{
        icon:
          activeTab === "BEHIND"
            ? CheckCircle2
            : activeTab === "ON_TRACK"
              ? Target
              : Clock,
        title:
          activeTab === "BEHIND"
            ? "All Students on Track"
            : activeTab === "ON_TRACK"
              ? "No Students on Track"
              : "All Students Scheduled",
        description:
          activeTab === "BEHIND"
            ? "Every enrolled student is on pace with their syllabus target dates."
            : activeTab === "ON_TRACK"
              ? "No students have met on-pace milestone metrics at this time."
              : "Every student has an active syllabus timeline configured.",
      }}
    >
      {displayStudents.map((student) => {
        const pace = student.calendarPace;
        const lag = pace?.lagPercent ?? 0;
        const actual = pace?.actualPercent ?? 0;
        const expected = pace?.expectedPercent ?? 0;
        const isCritical = pace?.status === "CRITICAL" || lag <= -30;
        const isOnTrack = pace?.status === "ON_TRACK";
        const isUnscheduled = !pace || pace.status === "NOT_SCHEDULED";
        const targetSubject =
          pace?.activeSubject ||
          student.userSettings?.focusSubject ||
          (isUnscheduled ? "No Active Study Plan" : "Study Plan");
        const initials = (student.name || "S")
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase();

        const hasGuidance =
          student.activeGuidance ||
          (student.guidanceAssignments || []).some(
            (g: { status?: string }) =>
              String(g.status).toUpperCase() === "PENDING" ||
              String(g.status).toUpperCase() === "IN_PROGRESS",
          );

        return (
          <WatchlistCardItem
            key={student.id}
            variant={
              isCritical
                ? "destructive"
                : !isOnTrack && !isUnscheduled
                  ? "warning"
                  : "default"
            }
            avatar={
              <Avatar className="size-7 border border-border shrink-0">
                <AvatarFallback
                  className={`text-xs font-bold ${
                    isOnTrack
                      ? "bg-success/15 text-success"
                      : isCritical
                        ? "bg-destructive/15 text-destructive"
                        : isUnscheduled
                          ? "bg-muted text-muted-foreground"
                          : "bg-warning/15 text-warning"
                  }`}
                >
                  {initials}
                </AvatarFallback>
              </Avatar>
            }
            title={student.name}
            subtitle={
              <span className="flex items-center gap-1">
                <Target className="size-3 text-muted-foreground/70" />
                <span>{targetSubject}</span>
              </span>
            }
            badges={
              <>
                {isOnTrack ? (
                  <Badge
                    variant="success-light"
                    size="xs"
                  >
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="size-3" />
                      <span>
                        {actual >= 100 ? "Completed" : "On Track"}
                      </span>
                    </span>
                  </Badge>
                ) : isUnscheduled ? (
                  <Badge
                    variant="secondary"
                    size="xs"
                  >
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      <span>Unscheduled</span>
                    </span>
                  </Badge>
                ) : (
                  <Badge
                    variant={isCritical ? "destructive-light" : "warning-light"}
                    size="xs"
                  >
                    <span className="flex items-center gap-1">
                      {isCritical ? (
                        <AlertOctagon className="size-3" />
                      ) : (
                        <TrendingDown className="size-3" />
                      )}
                      <span>{lag !== 0 ? `${lag}% Lag` : "Behind"}</span>
                    </span>
                  </Badge>
                )}

                {hasGuidance && (
                  <Badge
                    variant="secondary"
                    className="text-xs px-1.5 py-0 font-medium"
                    title="Assigned for guidance"
                  >
                    Guided
                  </Badge>
                )}
              </>
            }
            
         
          />
        );
      })}
    </WatchlistCard>
  );
}

export default CalendarPaceLagCard;

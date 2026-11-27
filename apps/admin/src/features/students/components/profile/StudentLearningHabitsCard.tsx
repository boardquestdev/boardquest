import { useState, useMemo, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Target,
  Flame,
  FileText,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Student, StudyPlanItem } from "../../types/types";

interface StudentLearningHabitsCardProps {
  student?: Student;
}

interface SubjectTargetConfig {
  id?: string;
  subject: string;
  shortName: string;
  startDate: Date;
  endDate: Date;
  status: "Active" | "Upcoming" | "Completed";
  color: string;
  priority?: string;
  goal?: string;
  targetQuestions?: number;
  targetAccuracy?: number;
  notes?: string;
  studyStatus?: string;
}

export function StudentLearningHabitsCard({ student }: StudentLearningHabitsCardProps) {
  // Compile subject targets purely from student.studyPlans (real database records)
  const subjectTargets: SubjectTargetConfig[] = useMemo(() => {
    const plans: StudyPlanItem[] = student?.studyPlans || [];
    if (!Array.isArray(plans) || plans.length === 0) return [];

    const now = new Date();

    return plans
      .filter((p) => p && p.subject)
      .map((p): SubjectTargetConfig | null => {
        const rawStart = p.startDate || p.createdAt;
        const rawEnd = p.endDate || p.targetDate || p.startDate || p.createdAt;

        const startDate = rawStart ? new Date(rawStart) : new Date();
        let endDate = rawEnd
          ? new Date(rawEnd)
          : new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);

        if (isNaN(startDate.getTime())) {
          return null;
        }
        if (isNaN(endDate.getTime()) || endDate < startDate) {
          endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);
        }

        let status: "Active" | "Upcoming" | "Completed";
        if (now >= startDate && now <= endDate) {
          status = "Active";
        } else if (now > endDate) {
          status = "Completed";
        } else {
          status = "Upcoming";
        }

        return {
          id: p.id,
          subject: p.subject,
          shortName: p.subject.split(" ")[0] || p.subject,
          startDate,
          endDate,
          status,
          color: "text-rose-500",
          priority: p.priority,
          goal: p.goal,
          targetQuestions: p.targetQuestions,
          targetAccuracy: p.targetAccuracy,
          notes: p.notes,
          studyStatus: p.status,
        };
      })
      .filter((t): t is SubjectTargetConfig => t !== null)
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }, [student?.studyPlans]);

  const [selectedSubject, setSelectedSubject] = useState<string>("");

  useEffect(() => {
    if (subjectTargets.length > 0) {
      const exists = subjectTargets.some((t) => t.subject === selectedSubject);
      if (!exists) {
        const objectiveMatch = student?.activeObjective?.subject
          ? subjectTargets.find(
              (t) =>
                t.subject.toLowerCase().trim() ===
                student.activeObjective?.subject.toLowerCase().trim(),
            )
          : null;
        const activeItem = subjectTargets.find((t) => t.status === "Active");
        setSelectedSubject(
          objectiveMatch?.subject || activeItem?.subject || subjectTargets[0].subject,
        );
      }
    } else {
      setSelectedSubject("");
    }
  }, [subjectTargets, student?.activeObjective, selectedSubject]);

  const activeTarget = useMemo(() => {
    if (subjectTargets.length === 0) return null;
    return (
      subjectTargets.find((t) => t.subject === selectedSubject) ||
      subjectTargets[0]
    );
  }, [subjectTargets, selectedSubject]);

  // Helper to compute calendar pace lag for any study target
  const computePaceForTarget = (target: SubjectTargetConfig | null) => {
    if (!target) return null;

    const now = new Date();
    const startDate = target.startDate;
    const endDate = target.endDate;
    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsed = now.getTime() - startDate.getTime();

    let expectedPercent: number;
    if (totalDuration > 0) {
      expectedPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
    } else {
      expectedPercent = now >= endDate ? 100 : 0;
    }

    const normTarget = target.subject.trim().toLowerCase();

    // 1. Prefer backend canonical calendarPace when active subject matches
    const calPace = student?.calendarPace;
    if (
      calPace &&
      calPace.activeSubject &&
      (calPace.activeSubject.toLowerCase().includes(normTarget) || normTarget.includes(calPace.activeSubject.toLowerCase()))
    ) {
      return {
        status: calPace.status,
        expectedPercent: calPace.expectedPercent,
        actualPercent: calPace.actualPercent,
        lagPercent: calPace.lagPercent,
      };
    }

    // 2. Check matching metric from student.subjectMetrics
    const matchedMetric = student?.subjectMetrics?.find((m) => {
      const s = (m.subject || "").trim().toLowerCase();
      return s === normTarget || s.includes(normTarget) || normTarget.includes(s);
    });

    let actualPercent = matchedMetric?.completion ?? 0;

    // 3. If metric completion unavailable, derive from lessonCompletions using real module count
    if (!matchedMetric && student?.lessonCompletions) {
      const completedCount = student.lessonCompletions.filter((c: any) => {
        const s = (c.subject || "").trim().toLowerCase();
        return (s === normTarget || s.includes(normTarget) || normTarget.includes(s)) && c.status === "completed";
      }).length;
      const expectedLessonsCount = Math.max(2, completedCount);
      actualPercent = Math.min(100, Math.round((completedCount / expectedLessonsCount) * 100));
    }

    const lagPercent = actualPercent - expectedPercent;

    let status: "ON_TRACK" | "BEHIND" | "CRITICAL";
    if (now > endDate && actualPercent < 100) {
      status = "CRITICAL";
    } else if (lagPercent < -25) {
      status = "CRITICAL";
    } else if (lagPercent < -10) {
      status = "BEHIND";
    } else {
      status = "ON_TRACK";
    }

    return {
      status,
      expectedPercent,
      actualPercent,
      lagPercent,
    };
  };

  const activeTargetPace = useMemo(() => {
    return computePaceForTarget(activeTarget);
  }, [activeTarget, student?.subjectMetrics, student?.lessonCompletions, student?.calendarPace]);

  const [currentYear, setCurrentYear] = useState<number>(() =>
    new Date().getFullYear(),
  );
  const [currentMonth, setCurrentMonth] = useState<number>(() =>
    new Date().getMonth(),
  );

  // Automatically adjust calendar when active target changes
  useEffect(() => {
    if (activeTarget && !isNaN(activeTarget.startDate.getTime())) {
      setCurrentYear(activeTarget.startDate.getFullYear());
      setCurrentMonth(activeTarget.startDate.getMonth());
    }
  }, [activeTarget?.subject]);

  const handleSelectSubject = (subjectName: string) => {
    setSelectedSubject(subjectName);
    const target = subjectTargets.find((t) => t.subject === subjectName);
    if (target && !isNaN(target.startDate.getTime())) {
      setCurrentYear(target.startDate.getFullYear());
      setCurrentMonth(target.startDate.getMonth());
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const monthName = new Date(
    currentYear,
    currentMonth,
    1,
  ).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const formatDateRange = (start: Date, end: Date) => {
    const startStr = start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const endStr = end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `${startStr} - ${endStr}`;
  };

  const isDayInTarget = (day: number) => {
    if (!activeTarget) return false;
    const d = new Date(currentYear, currentMonth, day);
    const start = new Date(
      activeTarget.startDate.getFullYear(),
      activeTarget.startDate.getMonth(),
      activeTarget.startDate.getDate(),
    );
    const end = new Date(
      activeTarget.endDate.getFullYear(),
      activeTarget.endDate.getMonth(),
      activeTarget.endDate.getDate(),
    );
    return d >= start && d <= end;
  };

  const isRangeStart = (day: number) => {
    if (!activeTarget) return false;
    return (
      currentYear === activeTarget.startDate.getFullYear() &&
      currentMonth === activeTarget.startDate.getMonth() &&
      day === activeTarget.startDate.getDate()
    );
  };

  const isRangeEnd = (day: number) => {
    if (!activeTarget) return false;
    return (
      currentYear === activeTarget.endDate.getFullYear() &&
      currentMonth === activeTarget.endDate.getMonth() &&
      day === activeTarget.endDate.getDate()
    );
  };

  const now = new Date();
  const isToday = (day: number) => {
    return (
      currentYear === now.getFullYear() &&
      currentMonth === now.getMonth() &&
      day === now.getDate()
    );
  };

  return (
    <Card className="h-full flex flex-col justify-between">
      {/* Card Header following shadcn Card composition */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/70">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-md bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
            <CalendarIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <CardTitle className="text-sm font-bold text-foreground">
              Study Period Targets
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Subject Milestones &amp; Calendar Pinpoints
            </CardDescription>
          </div>
        </div>

        {/* Month Switcher (visible when targets exist) */}
        {activeTarget && (
          <CardAction className="self-center">
            <div className="flex items-center gap-1 rounded-md border border-border bg-muted/40 p-0.5">
              <Button
                variant="ghost"
                size="icon-xs"
                type="button"
                onClick={prevMonth}
                className="size-5 rounded"
              >
                <ChevronLeft className="size-3.5" />
                <span className="sr-only">Previous Month</span>
              </Button>
              <span className="min-w-20 text-center text-xs font-semibold text-foreground px-1">
                {monthName}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                type="button"
                onClick={nextMonth}
                className="size-5 rounded"
              >
                <ChevronRight className="size-3.5" />
                <span className="sr-only">Next Month</span>
              </Button>
            </div>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-3 pt-3 flex-1 justify-between">
        {subjectTargets.length === 0 ? (
          /* Empty state following shadcn Empty primitive */
          <Empty className="py-10 border border-dashed border-border/80 rounded-md bg-muted/10 my-auto">
            <EmptyMedia variant="icon" className="size-10 rounded-md bg-muted/60 text-muted-foreground">
              <CalendarIcon className="size-5" />
            </EmptyMedia>
            <EmptyHeader className="max-w-sm gap-1">
              <EmptyTitle className="text-xs font-bold text-foreground">
                No Study Plans in Database
              </EmptyTitle>
              <EmptyDescription className="text-xs text-muted-foreground">
                This candidate has not scheduled any study period targets or subject milestones in BoardQuesters yet.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : activeTarget ? (
          <>
            {/* Target Period Badge Strip */}
            <div
              className={cn(
                "flex items-center justify-between p-2.5 rounded-md border transition-colors",
                activeTarget.status === "Active"
                  ? activeTargetPace?.status === "BEHIND"
                    ? "bg-amber-500/5 border-amber-500/30"
                    : activeTargetPace?.status === "CRITICAL"
                    ? "bg-destructive/5 border-destructive/30"
                    : "bg-emerald-500/5 border-emerald-500/30"
                  : "bg-muted/30 border-border/70"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={cn(
                    "size-7 rounded-md flex items-center justify-center shrink-0",
                    activeTarget.status === "Active"
                      ? activeTargetPace?.status === "BEHIND"
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        : activeTargetPace?.status === "CRITICAL"
                        ? "bg-destructive/15 text-destructive"
                        : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="size-3.5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground leading-none mb-1">
                    Study Period Target
                  </span>
                  <span className="text-xs font-bold text-foreground truncate">
                    {formatDateRange(activeTarget.startDate, activeTarget.endDate)}
                  </span>
                  {activeTarget.status === "Active" && activeTargetPace && (
                    <span
                      className={cn(
                        "text-[10px] font-semibold mt-0.5 truncate flex items-center gap-1",
                        activeTargetPace.status === "BEHIND"
                          ? "text-amber-600 dark:text-amber-400"
                          : activeTargetPace.status === "CRITICAL"
                          ? "text-destructive"
                          : "text-emerald-600 dark:text-emerald-400"
                      )}
                    >
                      <span>{activeTargetPace.actualPercent}% done</span>
                      <span className="text-muted-foreground/50">•</span>
                      <span className="text-muted-foreground">{activeTargetPace.expectedPercent}% exp</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap justify-end shrink-0">
                {activeTarget.status === "Active" ? (
                  <>
                    <Badge variant="outline" className="text-[10px] font-medium">
                      Active
                    </Badge>
                    {activeTargetPace?.status === "BEHIND" && (
                      <Badge variant="warning" className="gap-1 text-[10px] font-semibold">
                        <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                        Behind ({activeTargetPace.lagPercent}%)
                      </Badge>
                    )}
                    {activeTargetPace?.status === "CRITICAL" && (
                      <Badge variant="destructive" className="gap-1 text-[10px] font-semibold">
                        <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                        Critical Lag ({activeTargetPace.lagPercent}%)
                      </Badge>
                    )}
                    {activeTargetPace?.status === "ON_TRACK" && (
                      <Badge variant="success" className="gap-1 text-[10px] font-semibold">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        On Track
                      </Badge>
                    )}
                  </>
                ) : (
                  <Badge
                    variant={activeTarget.status === "Completed" ? "secondary" : "outline"}
                    className="text-[10px] font-medium"
                  >
                    {activeTarget.status}
                  </Badge>
                )}
              </div>
            </div>

            {/* Milestone Targets & Goal Callout */}
            {(activeTarget.priority || activeTarget.goal || activeTarget.notes || activeTarget.targetQuestions || activeTarget.targetAccuracy) && (
              <div className="p-2.5 rounded-md bg-muted/40 border border-border/70 flex flex-col gap-1 text-xs">
                <div className="flex items-center justify-between flex-wrap gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {activeTarget.priority && (
                      <Badge
                        variant={
                          activeTarget.priority.toUpperCase() === "HIGH"
                            ? "destructive"
                            : activeTarget.priority.toUpperCase() === "LOW"
                            ? "muted"
                            : "warning"
                        }
                        className="gap-1 text-[9px] uppercase font-bold"
                      >
                        {activeTarget.priority.toUpperCase() === "HIGH" && <Flame className="size-2.5" />}
                        {activeTarget.priority}
                      </Badge>
                    )}
                    {activeTarget.studyStatus && (
                      <Badge variant="outline" className="text-[9px] font-medium">
                        {activeTarget.studyStatus.replace("_", " ")}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-semibold text-muted-foreground">
                    <span className="text-primary">
                      🎯 {activeTarget.targetQuestions ?? 50} Qs
                    </span>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      📈 {activeTarget.targetAccuracy ?? 75}% Acc
                    </span>
                  </div>
                </div>

                {activeTarget.goal && (
                  <div className="flex items-start gap-1.5 pt-0.5 text-xs">
                    <Target className="size-3.5 text-primary shrink-0 mt-0.5" />
                    <p className="font-medium text-foreground truncate" title={activeTarget.goal}>
                      Goal: &ldquo;{activeTarget.goal}&rdquo;
                    </p>
                  </div>
                )}

                {activeTarget.notes && (
                  <div className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                    <FileText className="size-3 text-muted-foreground shrink-0 mt-0.5" />
                    <p className="italic truncate" title={activeTarget.notes}>
                      Notes: {activeTarget.notes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Interactive Mini-Calendar Grid */}
            <div className="flex flex-col gap-1.5 my-auto">
              {/* Days of Week Header */}
              <div className="grid grid-cols-7 text-center text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium">
                {Array.from({ length: firstDayIndex }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="h-6" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const inRange = isDayInTarget(day);
                  const start = isRangeStart(day);
                  const end = isRangeEnd(day);
                  const today = isToday(day);

                  return (
                    <div
                      key={`day-${day}`}
                      className={cn(
                        "h-6 flex items-center justify-center text-xs transition-colors relative rounded-md",
                        inRange
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 font-bold"
                          : "text-foreground hover:bg-muted/80",
                        (start || end) && "bg-rose-500 text-white font-bold ring-1 ring-rose-500"
                      )}
                    >
                      <span>{day}</span>
                      {today && !start && !end && (
                        <span className="absolute bottom-0.5 size-1 rounded-full bg-primary" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator className="my-1" />

            {/* Subject Chips Pinpoint Selector */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                <span>Target Disciplines</span>
                <span
                  className={cn(
                    "font-bold",
                    activeTarget.status === "Active" && activeTargetPace?.status === "BEHIND"
                      ? "text-amber-600 dark:text-amber-400"
                      : activeTarget.status === "Active" && activeTargetPace?.status === "CRITICAL"
                      ? "text-destructive"
                      : "text-primary"
                  )}
                >
                  {activeTarget.shortName}
                  {activeTarget.status === "Active" && activeTargetPace?.status === "BEHIND" && " (Behind)"}
                  {activeTarget.status === "Active" && activeTargetPace?.status === "CRITICAL" && " (Critical)"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {subjectTargets.map((item) => {
                  const isSelected = item.subject === selectedSubject;
                  const itemPace = computePaceForTarget(item);
                  return (
                    <Button
                      key={item.id || item.subject}
                      variant={isSelected ? "default" : "outline"}
                      size="xs"
                      type="button"
                      onClick={() => handleSelectSubject(item.subject)}
                      className="gap-1.5 text-xs font-semibold shrink-0"
                    >
                      {item.status === "Active" && (
                        <span
                          className={cn(
                            "size-1.5 rounded-full animate-pulse",
                            itemPace?.status === "BEHIND"
                              ? "bg-amber-500"
                              : itemPace?.status === "CRITICAL"
                              ? "bg-destructive"
                              : "bg-emerald-500"
                          )}
                        />
                      )}
                      {item.status === "Completed" && (
                        <CheckCircle2 className="size-3 text-emerald-500" />
                      )}
                      <span>{item.shortName}</span>
                      {item.status === "Active" && itemPace?.status === "BEHIND" && (
                        <span className="text-[10px] opacity-80">
                          ({itemPace.lagPercent}%)
                        </span>
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

export { StudentLearningHabitsCard as StudentStudyCalendarCard };

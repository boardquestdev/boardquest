import { useState } from "react";
import {
  Target,
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Flame,
  FileText,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Student, StudyPlanItem, SubjectMetricItem } from "../../types/types";

interface StudentStudyTargetPeriodCardProps {
  student: Student;
}

export function StudentStudyTargetPeriodCard({ student }: StudentStudyTargetPeriodCardProps) {
  const userSettings = student.userSettings;
  const activeObjective = student.activeObjective;
  const studyPlans: StudyPlanItem[] = student.studyPlans || [];
  const subjectMetrics: SubjectMetricItem[] = student.subjectMetrics || [];

  // Expanded row ID for showing full goal & notes
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);

  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "Not Scheduled";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDurationInDays = (start?: string | Date | null, end?: string | Date | null) => {
    if (!start || !end) return null;
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    if (isNaN(s) || isNaN(e) || e < s) return null;
    const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
    return diff <= 1 ? "1 day" : `${diff} days`;
  };

  // Calculate Target Board Exam Date countdown
  const now = new Date();
  let examDaysRemaining: number | null = null;
  if (userSettings?.targetExamDate) {
    const examDate = new Date(userSettings.targetExamDate);
    examDaysRemaining = Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }

  // Active Objective countdown
  const objectiveDaysRemaining = activeObjective?.daysRemaining ?? null;

  const renderPriorityBadge = (priority?: string) => {
    const p = (priority || "MEDIUM").toUpperCase();
    if (p === "HIGH") {
      return (
        <Badge variant="destructive" className="gap-1 text-[9px] uppercase font-bold">
          <Flame className="size-2.5" />
          High
        </Badge>
      );
    }
    if (p === "LOW") {
      return (
        <Badge variant="muted" className="text-[9px] uppercase font-bold">
          Low
        </Badge>
      );
    }
    return (
      <Badge variant="warning" className="text-[9px] uppercase font-bold">
        Medium
      </Badge>
    );
  };

  const renderStatusBadge = (status?: string, isCurrent?: boolean, isPast?: boolean) => {
    const st = (status || "IN_PROGRESS").toUpperCase();
    if (isCurrent) {
      return (
        <Badge variant="success" className="gap-1 text-[9px] uppercase font-bold">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Active Target
        </Badge>
      );
    }
    if (st === "COMPLETED" || isPast) {
      return (
        <Badge variant="secondary" className="gap-1 text-[9px] uppercase font-bold">
          <CheckCircle2 className="size-2.5 text-muted-foreground" />
          Completed
        </Badge>
      );
    }
    if (st === "PLANNED") {
      return (
        <Badge variant="outline" className="text-[9px] uppercase font-bold">
          Planned
        </Badge>
      );
    }
    return (
      <Badge variant="default" className="text-[9px] uppercase font-bold">
        In Progress
      </Badge>
    );
  };

  return (
    <Card className="gap-4">
      {/* Header */}
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-border/70">
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-base font-bold text-foreground">
            Study Target Period &amp; Licensure Objectives
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Target review periods, question quotas, accuracy goals, and scheduled discipline milestones configured in BoardQuesters.
          </CardDescription>
        </div>

        {userSettings?.targetBatch && (
          <Badge variant="secondary" className="text-xs font-semibold self-start sm:self-auto">
            {userSettings.targetBatch}
          </Badge>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-0">
        {/* Target Parameters Strip: 3 Mini KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* 1. Target Exam Date */}
          <div className="p-3 rounded-xl bg-muted/40 border border-border flex flex-col gap-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[10px] font-bold uppercase tracking-wider">Target Board Exam</span>
              <CalendarIcon className="size-3.5 text-primary" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-foreground">
              {formatDate(userSettings?.targetExamDate)}
            </p>
            {examDaysRemaining !== null ? (
              <Badge
                variant={examDaysRemaining > 0 ? "secondary" : "destructive"}
                className="w-fit text-[10px] font-semibold"
              >
                {examDaysRemaining > 0 ? `${examDaysRemaining} Days to Exam` : "Exam Period Passed"}
              </Badge>
            ) : (
              <span className="text-[10px] text-muted-foreground italic">Target date not set</span>
            )}
          </div>

          {/* 2. Daily Study Target Quota */}
          <div className="p-3 rounded-xl bg-muted/40 border border-border flex flex-col gap-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[10px] font-bold uppercase tracking-wider">Daily Target Quota</span>
              <Clock className="size-3.5 text-primary" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-foreground">
              {userSettings?.dailyQuota || 50} <span className="text-xs font-normal text-muted-foreground">Qs / Day</span>
            </p>
            <span className="text-[10px] text-muted-foreground">
              Daily practice commitment
            </span>
          </div>

          {/* 3. In-Game Focus Discipline */}
          <div className="p-3 rounded-xl bg-muted/40 border border-border flex flex-col gap-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-[10px] font-bold uppercase tracking-wider">Focus Subject</span>
              <Sparkles className="size-3.5 text-primary" />
            </div>
            <p className="font-bold text-xs sm:text-sm text-foreground truncate" title={userSettings?.focusSubject || "None Selected"}>
              {userSettings?.focusSubject && userSettings.focusSubject !== "none"
                ? userSettings.focusSubject
                : "Autonomous Review"}
            </p>
            <span className="text-[10px] text-muted-foreground">
              Current priority track
            </span>
          </div>
        </div>

        {/* Active Mission Objective Milestone (Current Target Period) */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-muted/30 border border-border/80 flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Active Mission Objective
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {activeObjective?.priority && renderPriorityBadge(activeObjective.priority)}
              {objectiveDaysRemaining !== null && (
                <Badge variant="outline" className="gap-1 text-[10px] font-semibold">
                  <Clock className="size-3 text-muted-foreground" />
                  {objectiveDaysRemaining > 0 ? `${objectiveDaysRemaining} Days Remaining` : "Due Today"}
                </Badge>
              )}
            </div>
          </div>

          {activeObjective ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                    Focus Discipline
                  </span>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base sm:text-lg font-bold text-foreground">
                      {activeObjective.subject}
                    </h4>
                    {renderStatusBadge(activeObjective.status, true, false)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {/* Target Period Range */}
                  <div className="bg-background border border-border px-3 py-1.5 rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Period</span>
                    <span className="font-semibold text-foreground">
                      {formatDate(activeObjective.startDate)} &rarr; {formatDate(activeObjective.endDate || activeObjective.targetDate)}
                    </span>
                  </div>

                  {/* Target Questions Quota */}
                  <div className="bg-background border border-border px-3 py-1.5 rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Question Goal</span>
                    <span className="font-semibold text-primary">
                      {activeObjective.targetQuestions ?? 50} Qs Target
                    </span>
                  </div>

                  {/* Target Accuracy */}
                  <div className="bg-background border border-border px-3 py-1.5 rounded-lg">
                    <span className="text-[9px] font-bold uppercase text-muted-foreground block">Target Accuracy</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {activeObjective.targetAccuracy ?? 75}% Min
                    </span>
                  </div>
                </div>
              </div>

              {/* Strategic Goal callout */}
              {activeObjective.goal && (
                <div className="p-2.5 rounded-lg bg-background border border-border flex items-start gap-2 text-xs">
                  <Target className="size-3.5 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-bold uppercase text-primary tracking-wider">
                      Candidate Milestone Goal
                    </span>
                    <p className="text-foreground font-medium leading-relaxed">
                      &ldquo;{activeObjective.goal}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {/* Study Notes */}
              {activeObjective.notes && (
                <div className="p-2 rounded-lg bg-background/60 border border-border/60 flex items-start gap-2 text-xs">
                  <FileText className="size-3 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                      Study Notes &amp; Tactics
                    </span>
                    <p className="text-muted-foreground italic text-xs leading-relaxed">
                      {activeObjective.notes}
                    </p>
                  </div>
                </div>
              )}

              {/* Target Progress Bar */}
              <div className="flex flex-col gap-1.5 pt-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                    <span>Discipline Mastery Progress</span>
                    <span className="text-[10px] text-muted-foreground/80">
                      (Target Threshold: {activeObjective.targetAccuracy ?? 75}%)
                    </span>
                  </span>
                  <span className="font-bold text-primary font-mono">{activeObjective.mastery}%</span>
                </div>
                <Progress value={activeObjective.mastery} className="h-2 rounded-full" />
              </div>
            </div>
          ) : (
            <Empty className="py-6 border border-dashed rounded-xl bg-background/50">
              <EmptyMedia variant="icon" className="size-8 rounded-lg bg-muted text-muted-foreground">
                <Target className="size-4" />
              </EmptyMedia>
              <EmptyHeader className="gap-1">
                <EmptyTitle className="text-xs font-semibold">No active subject milestone scheduled</EmptyTitle>
                <EmptyDescription className="text-xs">The student has not scheduled an active target period in the game yet.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>

        {/* Complete Study Target Periods Milestones Schedule Table */}
        {studyPlans.length > 0 && (
          <div className="flex flex-col gap-2.5 pt-1">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                <Layers className="size-3.5 text-primary" />
                Scheduled Subject Target Periods ({studyPlans.length})
              </h3>
              <span className="text-xs text-muted-foreground">In-Game Curriculum Milestones &amp; Tactical Roadmaps</span>
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <Table className="w-full text-xs">
                <TableHeader className="bg-muted/50 border-b border-border">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">Subject</TableHead>
                    <TableHead className="py-2.5 px-2 text-center">Priority</TableHead>
                    <TableHead className="py-2.5 px-2.5">Schedule Period</TableHead>
                    <TableHead className="py-2.5 px-2.5">Target Quota</TableHead>
                    <TableHead className="py-2.5 px-2.5 text-center">Status</TableHead>
                    <TableHead className="py-2.5 px-3 text-right">Mastery vs Goal</TableHead>
                    <TableHead className="py-2.5 px-2 text-center w-8"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studyPlans.map((plan) => {
                    const end = new Date(plan.endDate || plan.targetDate || "");
                    const isPast = !isNaN(end.getTime()) && end.getTime() < now.getTime();
                    const isCurrent = activeObjective?.id === plan.id || activeObjective?.subject === plan.subject;
                    const matchedMetric = subjectMetrics.find((m) => m.subject === plan.subject);
                    const masteryVal = matchedMetric?.proficiency ?? matchedMetric?.mastery ?? 0;
                    const targetAcc = plan.targetAccuracy ?? 75;
                    const targetQs = plan.targetQuestions ?? 50;
                    const duration = getDurationInDays(plan.startDate, plan.endDate || plan.targetDate);
                    const isExpanded = expandedPlanId === (plan.id || plan.subject);
                    const hasDetails = !!(plan.goal || plan.notes);

                    return (
                      <TableRow
                        key={plan.id || plan.subject}
                        className="hover:bg-muted/50 transition-colors"
                      >
                        {/* Subject */}
                        <TableCell className="py-2.5 px-3 font-semibold text-foreground">
                          <div className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-primary" />
                            <span className="truncate max-w-[140px] sm:max-w-[180px]">{plan.subject}</span>
                          </div>
                        </TableCell>

                        {/* Priority */}
                        <TableCell className="py-2.5 px-2 text-center">
                          {renderPriorityBadge(plan.priority)}
                        </TableCell>

                        {/* Period Range & Duration */}
                        <TableCell className="py-2.5 px-2.5 text-muted-foreground font-medium text-xs">
                          <div>
                            <span>{formatDate(plan.startDate)}</span>
                            <span className="mx-1 text-muted-foreground/60">&rarr;</span>
                            <span>{formatDate(plan.endDate || plan.targetDate)}</span>
                          </div>
                          {duration && (
                            <span className="text-[10px] text-muted-foreground">
                              ({duration})
                            </span>
                          )}
                        </TableCell>

                        {/* Target Commitments */}
                        <TableCell className="py-2.5 px-2.5 text-foreground font-medium text-xs">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-primary font-semibold">
                              {targetQs} Qs
                            </span>
                            <span className="text-muted-foreground/50">&bull;</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              {targetAcc}% Acc
                            </span>
                          </div>
                          {plan.goal && (
                            <p className="text-[10px] text-muted-foreground truncate max-w-[160px] italic">
                              &ldquo;{plan.goal}&rdquo;
                            </p>
                          )}
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-2.5 px-2.5 text-center">
                          {renderStatusBadge(plan.status, isCurrent, isPast)}
                        </TableCell>

                        {/* Mastery vs Goal */}
                        <TableCell className="py-2.5 px-3 text-right font-mono font-bold">
                          <div className="flex items-center justify-end gap-1">
                            <span className={cn(masteryVal >= targetAcc ? "text-emerald-600 dark:text-emerald-400" : "text-primary")}>
                              {masteryVal}%
                            </span>
                            <span className="text-[10px] text-muted-foreground font-normal">
                              / {targetAcc}%
                            </span>
                          </div>
                        </TableCell>

                        {/* Expand / Details Toggle */}
                        <TableCell className="py-2.5 px-2 text-center">
                          {hasDetails ? (
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              type="button"
                              onClick={() => setExpandedPlanId(isExpanded ? null : (plan.id || plan.subject))}
                              className="size-6 p-0"
                              title={isExpanded ? "Hide notes & goal" : "Show notes & goal"}
                            >
                              {isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                              <span className="sr-only">Toggle details</span>
                            </Button>
                          ) : (
                            <span className="text-muted-foreground/30">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Expanded Detail Box for Selected Subject */}
            {expandedPlanId && (() => {
              const plan = studyPlans.find((p) => (p.id || p.subject) === expandedPlanId);
              if (!plan || (!plan.goal && !plan.notes)) return null;

              return (
                <div className="p-3 rounded-xl bg-muted/40 border border-border flex flex-col gap-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-primary tracking-wider flex items-center gap-1.5">
                      <Target className="size-3.5" />
                      {plan.subject} &mdash; Tactical Blueprint
                    </span>
                    <Button
                      variant="ghost"
                      size="xs"
                      type="button"
                      onClick={() => setExpandedPlanId(null)}
                      className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                    >
                      Close
                    </Button>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {plan.goal && (
                      <div className="p-2.5 rounded-lg bg-background border border-border flex flex-col gap-1">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                          Milestone Objective
                        </span>
                        <p className="text-foreground font-medium leading-relaxed">
                          &ldquo;{plan.goal}&rdquo;
                        </p>
                      </div>
                    )}

                    {plan.notes && (
                      <div className="p-2.5 rounded-lg bg-background border border-border flex flex-col gap-1">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">
                          Candidate Strategy &amp; Notes
                        </span>
                        <p className="text-muted-foreground italic leading-relaxed">
                          {plan.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import {
  type SubjectStat,
  type OverallMetrics,
  type SubjectFilterType,
  SUBJECT_ICONS,
  SUBJECT_THEMES,
  DEFAULT_SUBJECT_THEME,
} from "./analyticsTypes";

interface CoreSubjectsTableProps {
  subjectStats: SubjectStat[];
  overallMetrics: OverallMetrics;
  activeSchoolYear: string;
}

export function CoreSubjectsTable({
  subjectStats,
  overallMetrics,
  activeSchoolYear,
}: CoreSubjectsTableProps) {
  const navigate = useNavigate();
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilterType>("all");

  const filteredSubjects = useMemo(() => {
    return subjectStats.filter((subject) => {
      const hasData = subject.passRate !== null;
      if (subjectFilter === "all") return true;
      if (subjectFilter === "passing") return hasData && subject.passRate! >= 75;
      if (subjectFilter === "borderline")
        return hasData && subject.passRate! >= 60 && subject.passRate! < 75;
      if (subjectFilter === "atRisk") return hasData && subject.passRate! < 60;
      if (subjectFilter === "pending") return !hasData;
      return true;
    });
  }, [subjectStats, subjectFilter]);

  const filterTabs = [
    { key: "all" as SubjectFilterType, label: "All Subjects", count: subjectStats.length },
    {
      key: "passing" as SubjectFilterType,
      label: "Passing (≥75%)",
      count: overallMetrics.passingCount,
    },
    {
      key: "borderline" as SubjectFilterType,
      label: "Borderline (60–74%)",
      count: overallMetrics.borderlineCount,
    },
    {
      key: "atRisk" as SubjectFilterType,
      label: "At Risk (<60%)",
      count: overallMetrics.atRiskCount,
    },
    {
      key: "pending" as SubjectFilterType,
      label: "Pending Data",
      count: Math.max(0, subjectStats.length - overallMetrics.scoredCount),
    },
  ];

  return (
    <Card className="w-full rounded-2xl border border-border bg-card gap-0 shadow-2xs overflow-hidden">
      {/* Card Header matching reference */}
      <CardHeader className=" pb-4 border-b border-border/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-black text-foreground tracking-tight flex items-center gap-2">
              <span>Curriculum & Board Subjects Hub</span>
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Overview of candidate passing rates, score distributions, and assessments across all {subjectStats.length} curriculum disciplines
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 text-xs font-bold gap-1.5 rounded-xl cursor-pointer"
            >
              <Link to={`/scores?sy=${encodeURIComponent(activeSchoolYear)}`}>
                <FileSpreadsheet className="size-3.5 text-primary" />
                <span>Enter Scores</span>
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Filter Tabs Strip matching reference */}
      <div className="flex items-center gap-1.5 px-5 py-2.5 bg-muted/20 border-b border-border/80 overflow-x-auto text-xs no-scrollbar">
        {filterTabs.map((tab) => {
          const isActive = subjectFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSubjectFilter(tab.key)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-background text-foreground font-bold shadow-xs border border-border"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/60 hover:border-border/60 border border-transparent"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "px-1.5 py-0.2 rounded-md text-[10px] font-bold",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Shadcn Table List */}
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="border-b border-border/70 hover:bg-transparent">
            <TableHead className="py-3 px-5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Subject
            </TableHead>
            <TableHead className="py-3 px-4 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Pass Rate
            </TableHead>
            <TableHead className="py-3 px-4 hidden lg:table-cell text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Mean Score
            </TableHead>
            <TableHead className="py-3 px-4 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody className="divide-y divide-border/60">
          {filteredSubjects.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6} className="p-0">
                <Empty className="py-12 border-0">
                  <EmptyMedia
                    variant="icon"
                    className="size-12 rounded-2xl bg-muted/80 text-muted-foreground border border-border/80"
                  >
                    <BookOpen className="size-6" />
                  </EmptyMedia>
                  <EmptyHeader>
                    <EmptyTitle className="text-sm font-bold text-foreground">
                      No Subjects in this Category
                    </EmptyTitle>
                    <EmptyDescription className="text-xs text-muted-foreground max-w-sm">
                      {subjectFilter === "passing" &&
                        "No core disciplines currently have passing rates of 75% or higher."}
                      {subjectFilter === "borderline" &&
                        "No subjects currently fall into the borderline (60–74%) performance band."}
                      {subjectFilter === "atRisk" &&
                        "No subjects are currently flagged as at-risk (<60%)."}
                      {subjectFilter === "pending" &&
                        "All core MTLE disciplines currently have logged assessment scores."}
                      {subjectFilter === "all" &&
                        "No core subjects have been recorded for this review center cohort."}
                    </EmptyDescription>
                  </EmptyHeader>
                  {subjectFilter !== "all" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSubjectFilter("all")}
                      className="h-8 text-xs font-bold rounded-xl mt-1 border-border cursor-pointer shadow-2xs hover:bg-accent"
                    >
                      View All Subjects
                    </Button>
                  )}
                </Empty>
              </TableCell>
            </TableRow>
          ) : (
            filteredSubjects.map((subject) => {
              const Icon = SUBJECT_ICONS[subject.slug] || BookOpen;
              const theme = SUBJECT_THEMES[subject.slug] || DEFAULT_SUBJECT_THEME;
              const hasData = subject.passRate !== null;
              const isPassing = hasData && subject.passRate! >= 75;
              const isBorderline = hasData && subject.passRate! >= 60 && subject.passRate! < 75;

              return (
                <TableRow
                  key={subject.slug}
                  onClick={() =>
                    navigate(
                      `/scores/subject/${subject.slug}?sy=${encodeURIComponent(activeSchoolYear)}`
                    )
                  }
                  className="group hover:bg-accent/50 dark:hover:bg-accent/40 transition-colors cursor-pointer"
                >
                  {/* Column 1: Subject info with Squircle icon */}
                  <TableCell className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "size-10 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300 group-hover:scale-105 shadow-2xs",
                          theme.iconBg,
                          theme.iconBorder,
                          theme.iconText
                        )}
                      >
                        <Icon className="size-5 stroke-[2]" />
                      </div>

                      <div className="min-w-0">
                        <span className="font-bold text-foreground text-sm group-hover:text-primary transition-colors block truncate max-w-[240px] sm:max-w-xs">
                          {subject.name}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                          <span className="font-mono text-[10px] font-bold text-foreground/80 bg-muted px-1.5 py-0.2 rounded border border-border/70">
                            {subject.code}
                          </span>
                          <span className="text-[10.5px]">
                            • {subject.weightPercent}% PRC Weight
                          </span>
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Column 2: Pass Rate with mini shadcn progress bar */}
                  <TableCell className="py-3.5 px-4">
                    {hasData ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "font-black text-sm",
                              isPassing
                                ? "text-emerald-500"
                                : isBorderline
                                ? "text-amber-500"
                                : "text-rose-500"
                            )}
                          >
                            {subject.passRate}%
                          </span>
                          <span className="text-[10px] text-muted-foreground font-medium">
                            (target ≥75%)
                          </span>
                        </div>
                        <Progress
                          value={Math.min(100, Math.max(4, subject.passRate!))}
                          className="w-24 sm:w-28 h-1.5 bg-muted/80"
                          indicatorClassName={cn(
                            "transition-all duration-500",
                            isPassing
                              ? "bg-emerald-500"
                              : isBorderline
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          )}
                        />
                      </div>
                    ) : (
                      <span className="text-[11px] text-muted-foreground italic">
                        No scores logged
                      </span>
                    )}
                  </TableCell>

                  {/* Column 4: Mean Score */}
                  <TableCell className="py-3.5 px-4 hidden lg:table-cell">
                    <div className="space-y-0.5">
                      <span className="font-bold text-foreground block text-xs">
                        {subject.avgMean !== null ? `${subject.avgMean} pts` : "—"}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        {subject.avgMean !== null ? "Average score" : "No assessments"}
                      </span>
                    </div>
                  </TableCell>

                  {/* Column 4: Standing Status Badge */}
                  <TableCell className="py-3.5 px-4">
                    {hasData ? (
                      isPassing ? (
                        <Badge
                          variant="outline"
                          className="gap-1 px-2 py-0.5 text-[10.5px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        >
                          <CheckCircle2 className="size-3 shrink-0" />
                          <span>Benchmark Met</span>
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="gap-1 px-2 py-0.5 text-[10.5px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                        >
                          <AlertTriangle className="size-3 shrink-0" />
                          <span>Remediation Advised</span>
                        </Badge>
                      )
                    ) : (
                      <Badge
                        variant="outline"
                        className="gap-1 px-2 py-0.5 text-[10.5px] font-medium bg-muted/60 text-muted-foreground border-border/70"
                      >
                        <Clock className="size-3 shrink-0" />
                        <span>Awaiting Data</span>
                      </Badge>
                    )}
                  </TableCell>

                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </Card>
  );
}

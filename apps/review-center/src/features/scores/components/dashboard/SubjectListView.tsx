import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { MEDTECH_SUBJECT_DETAILS } from "../../types";
import {
  SUBJECT_ICONS,
  SUBJECT_THEMES,
  DEFAULT_SUBJECT_THEME,
  getSubjectMetrics,
  type SubjectStatsMap,
} from "./types";

interface SubjectListViewProps {
  subjectStatsMap: SubjectStatsMap;
  selectedSchoolYear?: string;
}

export function SubjectListView({
  subjectStatsMap,
  selectedSchoolYear,
}: SubjectListViewProps) {
  const navigate = useNavigate();

  return (
    <Card className="rounded-2xl bg-card py-0 border border-border shadow-2xs overflow-hidden w-full">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="py-3.5 px-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Subject & Discipline
              </TableHead>
              <TableHead className="py-3.5 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Pass Rate
              </TableHead>
              <TableHead className="py-3.5 px-4 hidden lg:table-cell text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Cohort Mean
              </TableHead>
              <TableHead className="py-3.5 px-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-border/60">
            {MEDTECH_SUBJECT_DETAILS.map((subject) => {
              const Icon = SUBJECT_ICONS[subject.slug] || FlaskConical;
              const stats = subjectStatsMap.get(subject.name);
              const metrics = getSubjectMetrics(stats);
              const theme = SUBJECT_THEMES[subject.slug] || DEFAULT_SUBJECT_THEME;

              const hasData = metrics.passRate !== null;
              const isPassing = hasData && metrics.passRate! >= 75;
              const isBorderline =
                hasData && metrics.passRate! >= 60 && metrics.passRate! < 75;

              return (
                <TableRow
                  key={subject.slug}
                  onClick={() =>
                    navigate(
                      `/scores/subject/${subject.slug}?sy=${encodeURIComponent(
                        selectedSchoolYear || ""
                      )}`
                    )
                  }
                  className="group hover:bg-accent/50 dark:hover:bg-accent/40 transition-colors cursor-pointer"
                >
                  {/* Column 1: Subject Details with Themed Squircle Icon */}
                  <TableCell className="py-4 px-5">
                    <div className="flex items-center gap-3.5 min-w-0">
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
                      <div className="space-y-0.5 min-w-0 max-w-sm sm:max-w-md">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-foreground group-hover:text-primary text-sm tracking-tight truncate transition-colors">
                            {subject.name}
                          </span>
                        
                          
                        </div>
                      
                      </div>
                    </div>
                  </TableCell>

                  {/* Column 2: Pass Rate & Mini Progress */}
                  <TableCell className="py-4 px-4">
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
                            {metrics.passRate}%
                          </span>
                          <span className="text-[10px] text-muted-foreground font-medium">
                            (target ≥75%)
                          </span>
                        </div>
                        <Progress
                          value={Math.min(100, Math.max(4, metrics.passRate!))}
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
                      <span className="text-xs text-muted-foreground italic">
                        No scores logged
                      </span>
                    )}
                  </TableCell>

                  {/* Column 4: Cohort Mean */}
                  <TableCell className="py-4 px-4 hidden lg:table-cell">
                    <div className="space-y-0.5">
                      <span className="font-bold text-foreground block text-xs">
                        {metrics.mean !== null ? `${metrics.mean} pts` : "—"}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        {metrics.mean !== null
                          ? "Average score"
                          : "No assessments"}
                      </span>
                    </div>
                  </TableCell>

                  {/* Column 5: Status Badge */}
                  <TableCell className="py-4 px-4">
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
                        <span>Awaiting Assessments</span>
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

export default SubjectListView;

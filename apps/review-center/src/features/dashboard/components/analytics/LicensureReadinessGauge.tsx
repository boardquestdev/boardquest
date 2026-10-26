import React from "react";
import { Award } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import type { DonutData } from "./analyticsTypes";

interface LicensureReadinessGaugeProps {
  donutData: DonutData;
  predictedBoardPassRate: number | null;
}

export function LicensureReadinessGauge({
  donutData,
  predictedBoardPassRate,
}: LicensureReadinessGaugeProps) {
  return (
    <Card className="lg:col-span-5 rounded-3xl border-border bg-card shadow-2xs flex flex-col justify-between">
      <CardHeader className="border-b border-border/80">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-black text-foreground flex items-center gap-2">
              <Award className="size-4 text-primary" />
              <span>Licensure Exam Readiness</span>
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Predicted board performance &amp; discipline breakdown
            </CardDescription>
          </div>
          {predictedBoardPassRate !== null && (
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] font-bold",
                predictedBoardPassRate >= 75
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : predictedBoardPassRate >= 60
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
              )}
            >
              {predictedBoardPassRate >= 75
                ? "Passing Standing"
                : predictedBoardPassRate >= 60
                ? "Borderline"
                : "Needs Remediation"}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
        {/* Donut Chart with Center Percentage */}
        <div className="relative w-full h-[220px] sm:h-[240px] flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                <linearGradient id="donutEmeraldGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="donutAmberGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
                <linearGradient id="donutRoseGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
                <linearGradient id="donutSlateGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
              </defs>

              <Pie
                data={donutData.activeSlices}
                dataKey="value"
                nameKey="shortName"
                cx="50%"
                cy="50%"
                innerRadius={68}
                outerRadius={95}
                paddingAngle={donutData.activeSlices.length > 1 ? 4 : 0}
                cornerRadius={6}
                startAngle={90}
                endAngle={-270}
                stroke="hsl(var(--card))"
                strokeWidth={3}
              >
                {donutData.activeSlices.map((entry, index) => (
                  <Cell
                    key={`donut-cell-${index}`}
                    fill={`url(#${entry.gradientId})`}
                    className="cursor-pointer transition-all duration-300 hover:opacity-85 outline-none"
                  />
                ))}
              </Pie>

              <Tooltip
                content={({ active, payload }: any) => {
                  if (active && payload && payload.length > 0) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-popover/95 backdrop-blur-md border border-border rounded-xl p-3 shadow-xl text-xs space-y-1.5 z-50 min-w-[190px]">
                        <div className="flex items-center gap-2 font-bold text-foreground">
                          <span
                            className="size-2.5 rounded-[3px] shrink-0"
                            style={{ backgroundColor: data.color }}
                          />
                          <span>{data.name}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground flex justify-between">
                          <span>Disciplines:</span>
                          <span className="font-bold text-foreground">
                            {data.value} of 6 ({((data.value / 6) * 100).toFixed(0)}%)
                          </span>
                        </div>
                        {data.subjects && data.subjects.length > 0 && (
                          <div className="pt-1.5 border-t border-border/60 space-y-1">
                            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">
                              Subjects:
                            </span>
                            {data.subjects.map((s: any) => (
                              <div
                                key={s.slug}
                                className="text-[11px] flex justify-between items-center text-muted-foreground"
                              >
                                <span className="truncate max-w-[120px]">{s.code}</span>
                                <span className="font-semibold text-foreground">
                                  {s.passRate !== null ? `${s.passRate}%` : "No data"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Center Label (50% / Readiness) */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
            <span className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
              {predictedBoardPassRate !== null ? `${predictedBoardPassRate}%` : "—"}
            </span>
            <span className="text-xs font-semibold text-muted-foreground mt-0.5">
              {predictedBoardPassRate !== null ? "Readiness" : "Standby"}
            </span>
          </div>
        </div>

        {/* Bottom Legend Strip */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5 gap-y-2 text-xs text-muted-foreground pt-1">
            {donutData.allCategories.map((cat) => (
              <div key={cat.key} className="flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-[3px] shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-[11px] font-medium text-foreground">{cat.shortName}</span>
                <span className="text-[10px] font-bold text-muted-foreground">({cat.value})</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-muted-foreground text-center">
            Calculated from candidate quiz and mock exam scores weighted by MTLE board criteria.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

import React from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from "recharts";
import type { BarChartItem } from "./analyticsTypes";

interface SubjectBenchmarkBarChartProps {
  chartData: BarChartItem[];
  activeSchoolYear: string;
}

export function SubjectBenchmarkBarChart({
  chartData,
  activeSchoolYear,
}: SubjectBenchmarkBarChartProps) {
  const navigate = useNavigate();

  return (
    <Card className="lg:col-span-7 rounded-3xl border-border bg-card shadow-2xs flex flex-col justify-between">
      <CardHeader className="border-b border-border/80">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-black text-foreground flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" />
            <span>Subject Passing Rates vs PRC Benchmark</span>
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
        {/* Benchmark Legend Strip */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-muted-foreground pb-1 px-1 gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-emerald-500" />
              <span>&ge;75% Passing</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-amber-500" />
              <span>60–74% Borderline</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-rose-500" />
              <span>&lt;60% At Risk</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="inline-block w-4 h-0.5 border-t-2 border-dashed border-emerald-500" />
              <span>75% Passing Line</span>
            </span>
          </div>
        </div>

        {/* Recharts Bar Chart Container */}
        <div className="w-full h-[290px] sm:h-[315px] pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 22, right: 15, left: -18, bottom: 22 }}
              onClick={(state: any) => {
                const payload = state?.activePayload;
                if (payload && payload.length > 0) {
                  const item = payload[0]?.payload;
                  if (item?.slug) {
                    navigate(
                      `/scores/subject/${item.slug}?sy=${encodeURIComponent(activeSchoolYear)}`
                    );
                  }
                }
              }}
            >
              <defs>
                <linearGradient id="emeraldBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="amberBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
                <linearGradient id="roseBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--border))"
                opacity={0.6}
              />

              <XAxis
                dataKey="code"
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
                interval={0}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const item = chartData.find((d) => d.code === payload.value);
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={12}
                        textAnchor="middle"
                        fill="currentColor"
                        className="text-[11px] font-bold fill-foreground"
                      >
                        {payload.value}
                      </text>
                      {item && (
                        <text
                          x={0}
                          y={25}
                          textAnchor="middle"
                          fill="currentColor"
                          className="text-[9.5px] fill-muted-foreground"
                        >
                          {item.weightPercent}%
                        </text>
                      )}
                    </g>
                  );
                }}
              />

              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "hsl(var(--muted-foreground))",
                  fontSize: 10.5,
                  fontWeight: 600,
                }}
                tickFormatter={(v) => `${v}%`}
              />

              <Tooltip
                cursor={{ fill: "hsl(var(--muted) / 0.35)", radius: 8 }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as BarChartItem;
                    return (
                      <div className="bg-popover/95 backdrop-blur-md border border-border rounded-xl p-3 shadow-xl text-xs space-y-1.5 z-50 min-w-[210px]">
                        <div className="flex items-center justify-between pb-1 border-b border-border/60">
                          <span className="font-bold text-foreground truncate max-w-[150px]">
                            {data.name}
                          </span>
                          <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded font-bold text-foreground">
                            {data.code}
                          </span>
                        </div>

                        <div className="space-y-1 pt-0.5">
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Passing Rate:</span>
                            <span
                              className={cn(
                                "font-black text-sm",
                                !data.hasData
                                  ? "text-muted-foreground"
                                  : data.passRate >= 75
                                  ? "text-emerald-500"
                                  : data.passRate >= 60
                                  ? "text-amber-500"
                                  : "text-rose-500"
                              )}
                            >
                              {data.hasData ? `${data.passRate}%` : "No scores logged"}
                            </span>
                          </div>

                          <div className="flex justify-between text-muted-foreground">
                            <span>PRC Exam Weight:</span>
                            <span className="font-bold text-foreground">
                              {data.weightPercent}%
                            </span>
                          </div>

                          <div className="flex justify-between text-muted-foreground">
                            <span>Candidates Tested:</span>
                            <span className="font-bold text-foreground">
                              {data.passed} / {data.totalScored} passed
                            </span>
                          </div>

                          <div className="flex justify-between text-muted-foreground">
                            <span>Assessments:</span>
                            <span className="font-bold text-foreground">
                              {data.assessmentsCount} logged
                            </span>
                          </div>

                          {data.avgMean !== null && (
                            <div className="flex justify-between text-muted-foreground pt-0.5 border-t border-border/50">
                              <span>Average Mean:</span>
                              <span className="font-bold text-foreground">
                                {data.avgMean} pts
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="pt-1 text-[10px] text-primary font-bold flex items-center justify-between">
                          <span>Click bar to view subject details</span>
                          <span>&rarr;</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Benchmark Reference Lines */}
              <ReferenceLine
                y={75}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={1.8}
                label={{
                  value: "75% Target",
                  position: "insideTopRight",
                  fill: "#10b981",
                  fontSize: 10,
                  fontWeight: 700,
                  dy: -8,
                }}
              />

              <ReferenceLine
                y={50}
                stroke="#f43f5e"
                strokeDasharray="3 3"
                strokeWidth={1.2}
                opacity={0.65}
                label={{
                  value: "50% Min",
                  position: "insideBottomRight",
                  fill: "#f43f5e",
                  fontSize: 9.5,
                  fontWeight: 700,
                  dy: 10,
                }}
              />

              <Bar
                dataKey="chartValue"
                radius={[8, 8, 2, 2]}
                maxBarSize={44}
                label={(props: any) => {
                  const { x, y, width, index } = props;
                  const item = chartData[index];
                  if (!item) return null;

                  return (
                    <text
                      x={x + width / 2}
                      y={item.hasData ? Math.max(16, y - 6) : 260}
                      textAnchor="middle"
                      className={cn(
                        "text-[10px] font-black fill-foreground select-none pointer-events-none",
                        !item.hasData && "fill-muted-foreground/60 text-[9px]"
                      )}
                    >
                      {item.hasData ? `${item.passRate}%` : "—"}
                    </text>
                  );
                }}
              >
                {chartData.map((entry, index) => {
                  let fillUrl = "url(#emeraldBarGrad)";
                  if (!entry.hasData) fillUrl = "currentColor";
                  else if (entry.passRate >= 75) fillUrl = "url(#emeraldBarGrad)";
                  else if (entry.passRate >= 60) fillUrl = "url(#amberBarGrad)";
                  else fillUrl = "url(#roseBarGrad)";

                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={fillUrl}
                      className={cn(
                        "cursor-pointer transition-all duration-300 hover:opacity-5",
                        !entry.hasData && "fillstroke-dashed stroke-border"
                      )}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

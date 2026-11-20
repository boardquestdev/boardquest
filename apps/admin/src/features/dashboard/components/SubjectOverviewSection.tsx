import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  TrendingDown,
  TrendingUp,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/reui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/reui/alert";
import {
  ChartContainer,
  ChartTooltip,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  type ChartConfig,
} from "@/components/ui/chart";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSubjects } from "@/features/users";
import { cn } from "@/lib/utils";
import { useDashboardAnalyticsSummary } from "../api/useDashboardAnalytics";

const PASSING_THRESHOLD = 75;

// Color sequence pairing light and dark tones for dynamic theme adaptability
interface PaletteItem {
  light: string;
  dark: string;
}

const PALETTE: PaletteItem[] = [
  { light: "#64748b", dark: "#94a3b8" }, // Slate / Silver (Bar 1 in photo)
  { light: "#e11d48", dark: "#fb7185" }, // Rose / Magenta (Bar 2 in photo)
  { light: "#4f46e5", dark: "#818cf8" }, // Indigo / Purple (Bar 3 in photo)
  { light: "#0284c7", dark: "#38bdf8" }, // Sky / Cyan (Bar 4 in photo)
  { light: "#059669", dark: "#34d399" }, // Emerald / Mint (Bar 5 in photo)
  { light: "#d97706", dark: "#fbbf24" }, // Amber (Subject 6)
  { light: "#7c3aed", dark: "#a78bfa" }, // Violet (Subject 7)
  { light: "#0d9488", dark: "#2dd4bf" }, // Teal (Subject 8)
];

const chartConfig = {
  proficiency: {
    label: "Proficiency",
  },
} satisfies ChartConfig;

function getSubjectShortName(name: string): string {
  const lower = (name || "").toLowerCase().trim();
  if (
    lower.includes("immunology") ||
    lower.includes("serology") ||
    lower.includes("immunohematology")
  ) {
    return "Immuno & Serology";
  }
  if (lower.includes("microscopy") || lower.includes("parasitology")) {
    return "Clin. Microscopy";
  }
  if (lower.includes("histopath") || lower.includes("laws")) {
    return "Histopath & Laws";
  }
  if (lower.includes("chemistry")) {
    return "Clinical Chemistry";
  }
  if (lower.includes("microbiology")) {
    return "Microbiology";
  }
  if (lower.includes("hematology")) {
    return "Hematology";
  }
  if (name.length > 20) {
    return name.slice(0, 18) + "...";
  }
  return name;
}

function getSubjectCompactName(name: string): string {
  const lower = (name || "").toLowerCase().trim();
  if (
    lower.includes("immunology") ||
    lower.includes("serology") ||
    lower.includes("immunohematology")
  ) {
    return "Immuno";
  }
  if (lower.includes("microscopy") || lower.includes("parasitology")) {
    return "Microscopy";
  }
  if (lower.includes("histopath") || lower.includes("laws")) {
    return "Histopath";
  }
  if (lower.includes("chemistry")) {
    return "Chemistry";
  }
  if (lower.includes("microbiology")) {
    return "Microbio";
  }
  if (lower.includes("hematology")) {
    return "Hematology";
  }
  if (name.length > 10) {
    return name.slice(0, 9) + "..";
  }
  return name;
}

interface TooltipPayloadItem {
  payload: {
    id: string;
    name: string;
    shortName: string;
    displayName: string;
    code: string;
    proficiency: number;
    questionCount: number;
    color: string;
  };
}

function ChartCustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload;
  if (!data) return null;

  return (
    <div className="rounded-md border border-border/70 bg-popover/95 p-3 text-popover-foreground shadow-xl backdrop-blur-md min-w-[140px] text-xs transition-opacity duration-150">
      <div className="font-semibold text-xs text-foreground tracking-tight">
        {data.name || data.displayName}
      </div>
      <div className="my-1.5 h-px w-full bg-border/60" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span
            className="size-2 rounded-full shrink-0"
            style={{ backgroundColor: data.color }}
          />
          <span>Proficiency</span>
        </div>
        <span className="font-mono font-semibold text-foreground tabular-nums">
          {data.proficiency}%
        </span>
      </div>
      {typeof data.questionCount === "number" && (
        <div className="flex items-center justify-between gap-4 mt-1.5 text-muted-foreground">
          <span>Questions</span>
          <span className="font-mono font-medium text-foreground/80 tabular-nums">
            {data.questionCount}
          </span>
        </div>
      )}
    </div>
  );
}

interface SubjectCategory {
  id?: string;
  name?: string;
  questionCount?: number;
  proficiency?: number;
  _count?: { questions?: number };
  questions?: unknown[];
}

interface AnalyticsSubject {
  id: string;
  name: string;
  questionCount: number;
  proficiency: number;
}

export function SubjectOverviewSection() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const {
    data: dbCategories = [],
    isLoading: isSubjectsLoading,
    isError: isSubjectsError,
    refetch: refetchSubjects,
  } = useSubjects({
    all: true,
  });
  const {
    data: analytics,
    isLoading: isAnalyticsLoading,
    isError: isAnalyticsError,
    refetch: refetchAnalytics,
  } = useDashboardAnalyticsSummary();

  const analyticsSubjects = (analytics?.subjects || []) as AnalyticsSubject[];
  const categoriesList = (Array.isArray(dbCategories)
    ? dbCategories
    : []) as SubjectCategory[];

  const sourceSubjects =
    categoriesList.length > 0 ? categoriesList : analyticsSubjects;

  const subjectsToDisplay = sourceSubjects.map((cat, index) => {
    const catName = (cat.name || "").toLowerCase();

    const matchedDbCat = categoriesList.find(
      (c) => c.id === cat.id || (c.name || "").toLowerCase() === catName,
    );

    const questionCount =
      typeof cat.questionCount === "number"
        ? cat.questionCount
        : typeof matchedDbCat?.questionCount === "number"
          ? matchedDbCat.questionCount
          : typeof (cat as any)._count?.questions === "number"
            ? (cat as any)._count.questions
            : Array.isArray((cat as any).questions)
              ? (cat as any).questions.length
              : 0;

    const matchedAnalytics = analyticsSubjects.find(
      (s) => s.id === cat.id || (s.name || "").toLowerCase() === catName,
    );

    const proficiency =
      typeof cat.proficiency === "number" && cat.proficiency > 0
        ? cat.proficiency
        : typeof matchedAnalytics?.proficiency === "number"
          ? matchedAnalytics.proficiency
          : typeof matchedDbCat?.proficiency === "number"
            ? matchedDbCat.proficiency
            : 0;

    const defaultCode = cat.name
      ? cat.name
          .split(" ")
          .filter(Boolean)
          .map((w: string) => w[0])
          .join("")
          .toUpperCase()
          .slice(0, 4) + `-${301 + index}`
      : `SBJ-${index + 1}`;

    const paletteEntry = PALETTE[index % PALETTE.length];
    const color = isDark ? paletteEntry.dark : paletteEntry.light;
    const name = cat.name || matchedDbCat?.name || `Subject ${index + 1}`;
    const shortName = getSubjectShortName(name);
    const compactName = getSubjectCompactName(name);

    return {
      id: cat.id || matchedDbCat?.id || String(index + 1),
      name,
      code: defaultCode,
      shortName,
      compactName,
      displayName: isMobile ? compactName : shortName,
      proficiency,
      questionCount,
      color,
    };
  });

  const isLoading =
    (isSubjectsLoading || isAnalyticsLoading) && sourceSubjects.length === 0;
  const isError = isSubjectsError || isAnalyticsError;

  const avgProficiency =
    subjectsToDisplay.length > 0
      ? Math.round(
          subjectsToDisplay.reduce((acc, s) => acc + s.proficiency, 0) /
            subjectsToDisplay.length,
        )
      : 0;

  const benchmarkRate =
    typeof analytics?.overallPassRate === "number"
      ? analytics.overallPassRate
      : avgProficiency;

  const isPassing = benchmarkRate >= PASSING_THRESHOLD;

  const handleBarClick = (entry: unknown) => {
    const item = entry as { id?: string; payload?: { id?: string } } | undefined;
    const subjectId = item?.id || item?.payload?.id;
    if (subjectId) {
      navigate(`/subject-management/${subjectId}`);
    }
  };

  const handleRetry = () => {
    refetchSubjects();
    refetchAnalytics();
  };

  return (
    <Card size="sm" className="w-full shrink-0 min-h-fit flex flex-col font-sans">
      <CardHeader className="text-xs">
        <CardTitle>Licensure Subjects Overview</CardTitle>
        <CardDescription>
          Average student proficiency across board examination domains
        </CardDescription>
        <CardAction>
          <Badge
            variant={isPassing ? "success-light" : "destructive-light"}
            radius="full"
            className="font-mono font-medium text-xs gap-1 py-0.5 px-2.5 shrink-0"
          >
            {isPassing ? (
              <TrendingUp className="size-3.5 stroke-[2]" aria-hidden="true" />
            ) : (
              <TrendingDown className="size-3.5 stroke-[2]" aria-hidden="true" />
            )}
            <span>{benchmarkRate.toFixed(1)}%</span>
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-[280px] sm:h-[320px] w-full rounded-md" />
          </div>
        ) : isError ? (
          <div className="py-8 px-4 flex flex-col items-center justify-center gap-3 text-center">
            <Alert variant="destructive" className="max-w-md">
              <AlertTitle>Failed to load performance metrics</AlertTitle>
              <AlertDescription className="text-xs">
                Unable to fetch licensure examination subjects and evaluation data.
              </AlertDescription>
            </Alert>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="gap-1.5"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        ) : sourceSubjects.length === 0 ? (
          <div className="py-10 px-4 text-center flex flex-col items-center justify-center gap-3">
            <div className="size-10 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
              <BookOpen className="size-5 stroke-[1.5]" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">
                No Licensure Subjects Registered
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                Add subjects in Curriculum Management to begin tracking board exam domain performance.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate("/subject-management")}
              className="mt-1"
            >
              Manage Subjects
            </Button>
          </div>
        ) : (
          <div className="relative w-full rounded-md border border-border/70 bg-muted/30 dark:bg-zinc-950/40 p-4 sm:p-6 overflow-hidden">
            {/* Dotted Grid Background Matrix (Dynamic opacity & color matching theme) */}
            <div
              className="absolute inset-0 pointer-events-none text-muted-foreground/35 dark:text-muted-foreground/20"
              style={{
                backgroundImage:
                  "radial-gradient(circle, currentColor 1.25px, transparent 1.25px)",
                backgroundSize: "16px 16px",
              }}
              aria-hidden="true"
            />

            {/* Responsive Chart Container */}
            <div className="relative w-full overflow-x-auto scrollbar-none">
              <div className="min-w-[620px] lg:min-w-full">
                <ChartContainer
                  config={chartConfig}
                  className="w-full h-[280px] sm:h-[320px] aspect-auto"
                >
                  <BarChart
                    data={subjectsToDisplay}
                    margin={{ top: 24, right: 16, left: 16, bottom: 8 }}
                  >
                    <defs>
                      {subjectsToDisplay.map((subj, idx) => {
                        const color = subj.color;
                        return (
                          <pattern
                            key={`pattern-${subj.id || idx}`}
                            id={`diagonal-stripe-${subj.id || idx}`}
                            width="10"
                            height="10"
                            patternUnits="userSpaceOnUse"
                            patternTransform="rotate(45)"
                          >
                            {/* Faint tint background dynamically tuned for light vs dark */}
                            <rect
                              width="10"
                              height="10"
                              fill={color}
                              fillOpacity={isDark ? "0.18" : "0.12"}
                            />
                            {/* Diagonal line */}
                            <line
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="10"
                              stroke={color}
                              strokeWidth="1.5"
                              strokeOpacity={isDark ? "0.85" : "0.95"}
                            />
                          </pattern>
                        );
                      })}
                    </defs>

                    <YAxis domain={[0, 100]} hide={true} />

                    <XAxis
                      dataKey="displayName"
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      tick={({ x, y, payload }) => {
                        const datum = subjectsToDisplay.find(
                          (s) => s.displayName === payload.value,
                        );
                        return (
                          <text
                            x={x}
                            y={Number(y) + 14}
                            textAnchor="middle"
                            onClick={() =>
                              datum?.id &&
                              navigate(`/subject-management/${datum.id}`)
                            }
                            className="fill-muted-foreground hover:fill-foreground text-xs font-medium cursor-pointer transition-colors select-none"
                          >
                            {payload.value}
                          </text>
                        );
                      }}
                    />

                    <ChartTooltip
                      cursor={false}
                      content={<ChartCustomTooltip />}
                    />

                    <Bar
                      dataKey="proficiency"
                      minPointSize={6}
                      barSize={isMobile ? 48 : 82}
                      radius={[8, 8, 0, 0]}
                      onClick={handleBarClick}
                      className="cursor-pointer"
                    >
                      {subjectsToDisplay.map((subj, idx) => (
                        <Cell
                          key={`cell-${subj.id || idx}`}
                          fill={`url(#diagonal-stripe-${subj.id || idx})`}
                          stroke={subj.color}
                          strokeWidth={1.5}
                          className="cursor-pointer transition-opacity hover:opacity-90"
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SubjectOverviewSection;

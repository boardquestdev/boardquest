import type React from "react";
import {
  FlaskConical,
  Dna,
  Droplet,
  ShieldCheck,
  Microscope,
  Scale,
} from "lucide-react";
import type { MedTechSubjectDetail } from "@/features/scores/types";

export interface SubjectStat extends MedTechSubjectDetail {
  passed: number;
  failed: number;
  totalScored: number;
  passRate: number | null;
  avgMean: number | null;
  assessmentsCount: number;
  status: "PASSING" | "BORDERLINE" | "AT_RISK" | "NO_DATA";
}

export interface OverallMetrics {
  totalScored: number;
  totalPassed: number;
  totalFailed: number;
  overallPassRate: number | null;
  predictedBoardPassRate: number | null;
  topSubject: SubjectStat | null;
  lowestSubject: SubjectStat | null;
  passingCount: number;
  borderlineCount: number;
  atRiskCount: number;
  scoredCount: number;
}

export interface BarChartItem {
  slug: string;
  name: string;
  code: string;
  weightPercent: number;
  passRate: number;
  chartValue: number;
  hasData: boolean;
  passed: number;
  totalScored: number;
  assessmentsCount: number;
  avgMean: number | null;
}

export interface DonutCategory {
  key: string;
  name: string;
  shortName: string;
  value: number;
  color: string;
  gradientId: string;
  subjects: SubjectStat[];
}

export interface DonutData {
  allCategories: DonutCategory[];
  activeSlices: DonutCategory[];
}

export type SubjectFilterType =
  | "all"
  | "passing"
  | "borderline"
  | "atRisk"
  | "pending";

export const SUBJECT_ICONS: Record<string, React.ElementType> = {
  "clinical-chemistry": FlaskConical,
  "microbiology-parasitology": Dna,
  "hematology": Droplet,
  "immunology-serology": ShieldCheck,
  "clinical-microscopy": Microscope,
  "histopathology-medtech-laws": Scale,
};

export interface SubjectVisualTheme {
  borderAccent: string;
  topBarGradient: string;
  glowBg: string;
  iconBg: string;
  iconBorder: string;
  iconText: string;
}

export const SUBJECT_THEMES: Record<string, SubjectVisualTheme> = {
  "clinical-chemistry": {
    borderAccent: "hover:border-amber-500/50 hover:shadow-amber-500/10",
    topBarGradient: "from-amber-500 via-orange-400 to-amber-600/30",
    glowBg: "bg-amber-500",
    iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
    iconBorder: "border-amber-500/30",
    iconText: "text-amber-500 dark:text-amber-400",
  },
  "microbiology-parasitology": {
    borderAccent: "hover:border-purple-500/50 hover:shadow-purple-500/10",
    topBarGradient: "from-purple-500 via-indigo-400 to-purple-600/30",
    glowBg: "bg-purple-500",
    iconBg: "bg-purple-500/10 dark:bg-purple-500/15",
    iconBorder: "border-purple-500/30",
    iconText: "text-purple-500 dark:text-purple-400",
  },
  "hematology": {
    borderAccent: "hover:border-rose-500/50 hover:shadow-rose-500/10",
    topBarGradient: "from-rose-500 via-red-400 to-rose-600/30",
    glowBg: "bg-rose-500",
    iconBg: "bg-rose-500/10 dark:bg-rose-500/15",
    iconBorder: "border-rose-500/30",
    iconText: "text-rose-500 dark:text-rose-400",
  },
  "immunology-serology": {
    borderAccent: "hover:border-sky-500/50 hover:shadow-sky-500/10",
    topBarGradient: "from-sky-500 via-blue-400 to-sky-600/30",
    glowBg: "bg-sky-500",
    iconBg: "bg-sky-500/10 dark:bg-sky-500/15",
    iconBorder: "border-sky-500/30",
    iconText: "text-sky-500 dark:text-sky-400",
  },
  "clinical-microscopy": {
    borderAccent: "hover:border-emerald-500/50 hover:shadow-emerald-500/10",
    topBarGradient: "from-emerald-500 via-teal-400 to-emerald-600/30",
    glowBg: "bg-emerald-500",
    iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    iconBorder: "border-emerald-500/30",
    iconText: "text-emerald-500 dark:text-emerald-400",
  },
  "histopathology-medtech-laws": {
    borderAccent: "hover:border-indigo-500/50 hover:shadow-indigo-500/10",
    topBarGradient: "from-indigo-500 via-slate-400 to-indigo-600/30",
    glowBg: "bg-indigo-500",
    iconBg: "bg-indigo-500/10 dark:bg-indigo-500/15",
    iconBorder: "border-indigo-500/30",
    iconText: "text-indigo-500 dark:text-indigo-400",
  },
};

export const DEFAULT_SUBJECT_THEME: SubjectVisualTheme = {
  borderAccent: "hover:border-primary/50 hover:shadow-primary/10",
  topBarGradient: "from-primary via-primary/70 to-primary/20",
  glowBg: "bg-primary",
  iconBg: "bg-primary/10",
  iconBorder: "border-primary/30",
  iconText: "text-primary",
};

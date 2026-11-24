import { BookOpen, GraduationCap, Users, HelpCircle, Target } from "lucide-react";
import type { KpiInfoData } from "@/components/custom/kpi-card/KpiInfoPopover";

export interface KPICardContent {
  id: string;
  title: string;
  count: number;
  subtitle: string;
  icon: any;
  link: string;
  info: KpiInfoData;
}

export const kpiContentForTeachers = (
  teacherAuthoredCount: number,
  handledCategoriesCount: number,
  totalStudents: number,
  questionQuota: number = 0,
  remainingQuestions?: number,
): KPICardContent[] => [
  {
    id: "questions",
    title: "MY QUESTIONS",
    count: teacherAuthoredCount,
    subtitle: "Authored in draft & review",
    icon: HelpCircle,
    link: "/question-bank",
    info: {
      title: "My Authored Questions",
      whatItIs: "Total questions you have authored or submitted that are currently in draft or review status.",
      whatItsFor: "To monitor your content authoring progress toward assigned question encoding quotas.",
      whereItComesFrom: "Question Bank repository filtered by your author account.",
    },
  },
  {
    id: "curriculum",
    title: "HANDLED SUBJECTS",
    count: handledCategoriesCount,
    subtitle: "Assigned subject areas",
    icon: BookOpen,
    link: "/subject-management",
    info: {
      title: "Handled Curriculum Subjects",
      whatItIs: "The Medical Technology licensure domains or categories assigned to your teaching load.",
      whatItsFor: "To organize module materials, topic masteries, and question pools by discipline.",
      whereItComesFrom: "Curriculum library subject assignments.",
    },
  },
  {
    id: "students",
    title: "ENROLLED STUDENTS",
    count: totalStudents,
    subtitle: "Across all active cohorts",
    icon: GraduationCap,
    link: "/student-management",
    info: {
      title: "Enrolled Students",
      whatItIs: "Total registered reviewees enrolled across active board review cohorts.",
      whatItsFor: "To track student volume, pacing progress, and academic guidance outreach needs.",
      whereItComesFrom: "Student Directory and enrollment management database.",
    },
  },
  {
    id: "quota",
    title: "QUESTION QUOTA",
    count: questionQuota,
    subtitle:
      questionQuota > 0
        ? remainingQuestions === 0
          ? "Target completed"
          : `${remainingQuestions ?? 0} questions remaining`
        : "Assigned authoring target",
    icon: Target,
    link: "/question-bank",
    info: {
      title: "Question Authoring Quota",
      whatItIs: "Total question authoring quota assigned to you for your handled licensure subjects.",
      whatItsFor: "To monitor progress toward institutional question bank preparation targets.",
      whereItComesFrom: "Faculty question encoding quota tracker.",
    },
  },
];

export const kpiContentForAdmin = (
  totalQuestions: number,
  handledCategoriesCount: number,
  totalStudents: number,
  totalFaculties: number
): KPICardContent[] => [
  {
    id: "questions",
    title: "QUESTION BANK",
    count: totalQuestions,
    subtitle: "In question repository",
    icon: HelpCircle,
    link: "/question-bank",
    info: {
      title: "Question Bank Repository",
      whatItIs: "Total verified and active practice questions across all licensure subjects.",
      whatItsFor: "To ensure sufficient question volume and mock exam generation readiness.",
      whereItComesFrom: "Question Bank item database.",
    },
  },
  {
    id: "curriculum",
    title: "TOTAL SUBJECTS",
    count: handledCategoriesCount,
    subtitle: "All subject areas",
    icon: BookOpen,
    link: "/subject-management",
    info: {
      title: "Curriculum Board Subjects",
      whatItIs: "The core MTLE licensure disciplines configured with official PRC board exam weights.",
      whatItsFor: "To balance point-weighted GWA calculations and topic-level mastery evaluations.",
      whereItComesFrom: "Subject Management curriculum settings.",
    },
  },
  {
    id: "students",
    title: "ENROLLED STUDENTS",
    count: totalStudents,
    subtitle: "Across all active cohorts",
    icon: GraduationCap,
    link: "/student-management",
    info: {
      title: "Enrolled Students",
      whatItIs: "Total candidate reviewees enrolled across all active cohorts.",
      whatItsFor: "To monitor cohort academic standing, at-risk candidates, and pace adherence.",
      whereItComesFrom: "Student Directory and advising records.",
    },
  },
  {
    id: "users",
    title: "ACTIVE FACULTY",
    count: totalFaculties,
    subtitle: "Active teaching staff",
    icon: Users,
    link: "/settings?tab=users",
    info: {
      title: "Teaching Faculty",
      whatItIs: "Total instructional faculty, advisors, and encoding coordinators on the team.",
      whatItsFor: "To manage advisor guidance assignments and encoding quota allocations.",
      whereItComesFrom: "Institutional user accounts and role assignments.",
    },
  },
];
    

import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  LayoutDashboard,
  Clock,
  TrendingUp,
  Target,
  Award,
  Calculator,
  GraduationCap,
  Calendar as CalendarIcon,
  FileSpreadsheet,
  Mail,
  Sparkles,
} from "lucide-react";
import { StandardNavTabs, type NavTabItem } from "@/components/custom/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useStudent, useStudents } from "@/features/students";
import {
  PerformanceGraphsTab,
  ActivityTimelineTab,
  SyllabusReadinessTab,
  useStudentAnalyticsReport,
} from "@/features/analytics";
import { getStudentEarnedBadges } from "@/utils/badgeUtils";
import { useGameLeaderboard } from "@/features/game-management";

import { StudentProfileHeader } from "../components/profile/StudentProfileHeader";
import { StudentAiSummaryKpiStrip } from "../components/profile/StudentAiSummaryKpiStrip";
import { StudentCompetencyAnalytics } from "../components/profile/StudentCompetencyAnalytics";
import { StudentPredictedOutcomesCard } from "../components/profile/StudentPredictedOutcomesCard";
import { StudentLearningHabitsCard } from "../components/profile/StudentLearningHabitsCard";
import { StudentStudyTargetPeriodCard } from "../components/profile/StudentStudyTargetPeriodCard";
import { StudentCombatAttributesCard } from "../components/profile/StudentCombatAttributesCard";
import { StudentDisciplineProgressCard } from "../components/profile/StudentDisciplineProgressCard";
import { StudentAiInsightsCard } from "../components/profile/StudentAiActionCenterCard";
import { PointScorecardModal } from "../components/profile/PointScorecardModal";
import { AssignGuidanceModal } from "../components/AssignGuidanceModal";
import { EmailStudentModal } from "../components/EmailStudentModal";
import { StudentBadgesSection } from "../components/profile/StudentBadgesSection";
import { StudentAchievementHistory } from "../components/profile/StudentAchievementHistory";
import { StudentOutreachHistoryTab } from "../components/profile/StudentOutreachHistoryTab";
import StudentReviewCenterTab from "../components/profile/StudentReviewCenterTab";
import StudentExamResultsTab from "../components/profile/StudentExamResultsTab";
import { StudentTopicMasteryTab } from "../components/profile/StudentTopicMasteryTab";
import { StudentCalendarTab } from "../components/profile/StudentCalendarTab";

type StudentProfileTab =
  | "overview"
  | "timeline"
  | "graphs"
  | "readiness"
  | "student-calendar"
  | "topic-mastery"
  | "achievements"
  | "exam-results"
  | "review-center"
  | "advising-outreach";

export default function ViewStudent() {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const validTabs: StudentProfileTab[] = [
    "overview",
    "timeline",
    "graphs",
    "readiness",
    "student-calendar",
    "topic-mastery",
    "achievements",
    "exam-results",
    "review-center",
    "advising-outreach",
  ];
  const rawTabParam = searchParams.get("tab");
  const tabParam =
    rawTabParam === "calendar"
      ? ("student-calendar" as StudentProfileTab)
      : (rawTabParam as StudentProfileTab | null);
  const activeTab: StudentProfileTab =
    tabParam && validTabs.includes(tabParam) ? tabParam : "overview";

  const handleTabChange = (newTab: StudentProfileTab) => {
    if (newTab === activeTab) return;
    const newParams = new URLSearchParams(searchParams);
    if (newTab === "overview") {
      newParams.delete("tab");
    } else {
      newParams.set("tab", newTab);
    }
    setSearchParams(newParams);
  };

  const [isScorecardOpen, setIsScorecardOpen] = useState(false);
  const [isFormulaOpen, setIsFormulaOpen] = useState(false);
  const [isGuidanceOpen, setIsGuidanceOpen] = useState(false);
  const [guidancePrefill, setGuidancePrefill] = useState<{ subject?: string; reason?: string } | null>(null);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);



  const { data: studentDirect, isLoading: isDirectLoading } = useStudent(studentId);
  const { data: allStudentsData, isLoading: isListLoading } = useStudents({
    skip: 0,
    take: 100,
  });

  const { data: analyticsReport, isLoading: isReportLoading } =
    useStudentAnalyticsReport(studentId || null);
  const { data: leaderboardEntries } = useGameLeaderboard({ limit: 100 });

  const fallbackStudent = (allStudentsData?.students || []).find(
    (s) => s.id === studentId,
  );
  const student = studentDirect || fallbackStudent;
  const isLoading = (isDirectLoading || isListLoading) && !student;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-8 w-full max-w-7xl mx-auto animate-in fade-in duration-300 font-sans">
        <div className="h-6 w-48 bg-muted rounded-lg animate-pulse" />
        <div className="h-24 bg-card border border-border rounded-2xl p-6 animate-pulse" />
        <div className="h-28 bg-card border border-border rounded-2xl p-6 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-72 bg-card border border-border rounded-2xl p-6 animate-pulse md:col-span-2" />
          <div className="h-72 bg-card border border-border rounded-2xl p-6 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4 font-sans mt-12">
        <h2 className="text-xl font-bold text-foreground">
          Student Profile Not Found
        </h2>
        <p className="text-xs text-muted-foreground">
          The requested student account could not be retrieved. Please verify the student ID or select a student from the directory.
        </p>
        <Button
          onClick={() => navigate("/student-management")}
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl text-xs font-semibold"
        >
          Return to Student Directory
        </Button>
      </div>
    );
  }

  const activeStudent = student;
  const studentBadges = getStudentEarnedBadges(activeStudent);
  const unlockedBadgesCount = studentBadges.length;

  const totalPoints = activeStudent.scorecardSummary?.totalPoints ?? (activeStudent.xp || 0);
  const avgAccuracy = activeStudent.scorecardSummary?.avgProficiency ?? 0;
  const totalQuestions = (activeStudent.subjectMetrics || []).reduce(
    (acc, m) => acc + (m.totalQuestionsAnswered || 0),
    0
  );

  // Calculate student leaderboard rank
  const leaderboardRank = (() => {
    if (leaderboardEntries && leaderboardEntries.length > 0) {
      const entry = leaderboardEntries.find(
        (e) => e.userId === activeStudent.id || e.userName?.toLowerCase() === activeStudent.name?.toLowerCase()
      );
      if (entry?.rank) return entry.rank;
      const idx = leaderboardEntries.findIndex(
        (e) => e.userId === activeStudent.id || e.userName?.toLowerCase() === activeStudent.name?.toLowerCase()
      );
      if (idx !== -1) return idx + 1;
    }
    const rawStudents = allStudentsData?.students || [];
    if (rawStudents.length > 0) {
      const sorted = [...rawStudents].sort((a, b) => (b.xp || 0) - (a.xp || 0));
      const idx = sorted.findIndex((s) => s.id === activeStudent.id);
      if (idx !== -1) return idx + 1;
    }
    return 1;
  })();

  const NAV_TABS: NavTabItem<StudentProfileTab>[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "timeline", label: "Activity Timeline", icon: Clock },
    { id: "graphs", label: "Performance Graphs", icon: TrendingUp },
    { id: "readiness", label: "Syllabus & Readiness", icon: Target },
    {
      id: "student-calendar",
      label: "Student Calendar",
      icon: CalendarIcon,
    },
    {
      id: "topic-mastery",
      label: "Topic Mastery",
      icon: Sparkles,
    },
    {
      id: "achievements",
      label: "Achievements & Badges",
      icon: Award,
      badgeCount: unlockedBadgesCount,
    },
    {
      id: "exam-results",
      label: "Exam Results",
      icon: FileSpreadsheet,
      badgeCount: activeStudent.examResults?.length || undefined,
    },
    {
      id: "review-center",
      label: "Review Center Scores",
      icon: GraduationCap,
      badgeCount: activeStudent.reviewCenterTranscript?.scores?.length || undefined,
    },
    {
      id: "advising-outreach",
      label: "Advising & Outreach Log",
      icon: Mail,
      badgeCount: activeStudent.outreachLogs?.length || undefined,
    },
  ];

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-5 md:p-6 w-full max-w-7xl mx-auto animate-in fade-in duration-300 font-sans bg-background text-foreground pb-20">
      {/* 1. Header with Avatar, Name, Level & Leaderboard Rank Badges, and Right Actions */}
      <StudentProfileHeader
        student={activeStudent}
        leaderboardRank={leaderboardRank}
        onOpenScorecard={() => setIsScorecardOpen(true)}
        onOpenFormula={() => setIsFormulaOpen(true)}
        onAssignGuidance={() => setIsGuidanceOpen(true)}
        onReachOut={() => setIsEmailModalOpen(true)}
      />

      {/* 2. The Hero AI Summary & 6-Item KPI Strip */}
      <StudentAiSummaryKpiStrip student={activeStudent} />

      {/* 3. Standardized Horizontal Navigation Tabs Bar */}
      <StandardNavTabs
        tabs={NAV_TABS}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        showScrollButtons="auto"
      />

      {/* 4. Tab Contents */}

      {/* TAB 1: OVERVIEW (EXACT 2-COLUMN DASHBOARD LAYOUT FROM REFERENCE SCREENSHOT) */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start animate-in fade-in duration-200">
          {/* LEFT / CENTER COLUMN (Col span 8) */}
          <div className="xl:col-span-8 flex flex-col gap-4">
            {/* Row 1: Competency Analytics (Radar & Quest History) + Readiness Score */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <StudentCompetencyAnalytics
                metrics={activeStudent.subjectMetrics || []}
                accuracyHistory={activeStudent.accuracyHistory || []}
              />
              <StudentPredictedOutcomesCard
                student={activeStudent}
                readinessScore={analyticsReport?.studentInfo?.readinessScore ?? activeStudent.scorecardSummary?.avgProficiency}
              />
            </div>

            {/* Row 2: Study Target Calendar + Combat Attributes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <StudentLearningHabitsCard student={activeStudent} />
              <StudentCombatAttributesCard student={activeStudent} />
            </div>

            {/* Row 3: Study Target Period & Milestones Details */}
            <StudentStudyTargetPeriodCard student={activeStudent} />

            {/* Row 4: Discipline / Lesson Progress */}
            <StudentDisciplineProgressCard
              metrics={activeStudent.subjectMetrics || []}
              onOpenScorecard={() => setIsScorecardOpen(true)}
            />
          </div>

          {/* RIGHT COLUMN (Col span 4): AI Insights */}
          <div className="xl:col-span-4 flex flex-col gap-4">
            <StudentAiInsightsCard
              student={activeStudent}
              report={analyticsReport}
              onAssignGuidance={() => setIsGuidanceOpen(true)}
              onOpenScorecard={() => setIsScorecardOpen(true)}
            />
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVITY TIMELINE */}
      {activeTab === "timeline" && (
        <div className="animate-in fade-in duration-200">
          {analyticsReport ? (
            <ActivityTimelineTab report={analyticsReport} />
          ) : isReportLoading ? (
            <Card className="p-12 text-center border border-border rounded-2xl space-y-3">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </Card>
          ) : (
            <Card className="p-12 text-center border border-border rounded-2xl text-muted-foreground space-y-2">
              <Clock className="w-8 h-8 mx-auto opacity-40 text-primary" />
              <p className="font-bold text-foreground">No learning activity logged yet</p>
              <p className="text-xs">Completed exams, chapter nodes, and unlocked badges will appear in this timeline.</p>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: PERFORMANCE GRAPHS */}
      {activeTab === "graphs" && (
        <div className="animate-in fade-in duration-200">
          {analyticsReport ? (
            <PerformanceGraphsTab report={analyticsReport} />
          ) : isReportLoading ? (
            <Card className="p-12 text-center border border-border rounded-2xl space-y-3">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </Card>
          ) : (
            <Card className="p-12 text-center border border-border rounded-2xl text-muted-foreground space-y-2">
              <TrendingUp className="w-8 h-8 mx-auto opacity-40 text-primary" />
              <p className="font-bold text-foreground">No historical graph trend available</p>
              <p className="text-xs">Once the student completes mock evaluations, score progression graphs will be plotted here.</p>
            </Card>
          )}
        </div>
      )}

      {/* TAB 4: SYLLABUS & READINESS */}
      {activeTab === "readiness" && (
        <div className="animate-in fade-in duration-200 flex flex-col gap-4">
          <StudentStudyTargetPeriodCard student={activeStudent} />
          {analyticsReport ? (
            <SyllabusReadinessTab report={analyticsReport} />
          ) : isReportLoading ? (
            <Card className="p-12 text-center border border-border rounded-2xl space-y-3">
              <Skeleton className="h-6 w-48 mx-auto" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </Card>
          ) : (
            <Card className="p-12 text-center border border-border rounded-2xl text-muted-foreground space-y-2">
              <Target className="w-8 h-8 mx-auto opacity-40 text-primary" />
              <p className="font-bold text-foreground">Syllabus readiness data unavailable</p>
              <p className="text-xs">Syllabus module completion and target exam readiness gauge will appear here.</p>
            </Card>
          )}
        </div>
      )}

      {/* TAB: STUDENT ACADEMIC CALENDAR */}
      {activeTab === "student-calendar" && (
        <StudentCalendarTab
          student={activeStudent}
          onAssignGuidance={() => setIsGuidanceOpen(true)}
          onReachOut={() => setIsEmailModalOpen(true)}
        />
      )}

      {/* TAB: TOPIC MASTERY VIA AI ANALYTICS */}
      {activeTab === "topic-mastery" && (
        <StudentTopicMasteryTab
          student={activeStudent}
          onPrescribeGuidance={(initialData) => {
            if (initialData) {
              setGuidancePrefill(initialData);
            } else {
              setGuidancePrefill(null);
            }
            setIsGuidanceOpen(true);
          }}
        />
      )}

      {/* TAB 5: ACHIEVEMENTS & BADGES */}
      {activeTab === "achievements" && (
        <div className="animate-in fade-in duration-200">
          <Card className="bg-card border border-border rounded-2xl p-5 md:p-7 shadow-xs flex flex-col gap-6">
            <StudentBadgesSection badges={studentBadges} />
            <StudentAchievementHistory
              achievements={activeStudent.achievements || []}
              studentName={activeStudent.name}
              formatDate={formatDate}
            />
          </Card>
        </div>
      )}

      {/* TAB 6: EXAM RESULTS */}
      {activeTab === "exam-results" && (
        <StudentExamResultsTab student={activeStudent} />
      )}

      {/* TAB 7: REVIEW CENTER SCORES & BOARD LICENSURE TRANSCRIPT */}
      {activeTab === "review-center" && (
        <StudentReviewCenterTab student={activeStudent} />
      )}

      {/* TAB 8: ADVISING & OUTREACH LOG */}
      {activeTab === "advising-outreach" && (
        <StudentOutreachHistoryTab
          student={activeStudent}
          onReachOut={() => setIsEmailModalOpen(true)}
        />
      )}

      {/* MODAL: Official Candidate Scorecard Printable Document */}
      <PointScorecardModal
        open={isScorecardOpen}
        onOpenChange={setIsScorecardOpen}
        totalPoints={totalPoints}
        avgAccuracy={avgAccuracy}
        totalQuestions={totalQuestions}
        subjects={activeStudent.subjectMetrics || []}
        studentName={activeStudent.name}
        studentEmail={activeStudent.email}
      />

      {/* MODAL: Point Calculation Formula Breakdown */}
      <Dialog open={isFormulaOpen} onOpenChange={setIsFormulaOpen}>
        <DialogContent className="max-w-md rounded-2xl p-6 border border-border bg-card">
          <DialogHeader className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <Calculator className="w-4 h-4" />
              </span>
              <span className="text-[11px] font-black uppercase tracking-wider text-primary">
                Pointing Formula Reference
              </span>
            </div>
            <DialogTitle className="text-lg font-black text-foreground uppercase tracking-tight">
              How Points Are Calculated
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Standardized parameters governing candidate evaluation points in BoardQuest.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-xs py-2">
            <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
              <span className="font-bold text-foreground text-[11px] uppercase tracking-wider block">
                Per-Subject Points (Max 1,200 Pts / subject)
              </span>
              <p className="font-mono text-primary font-bold text-xs">
                Points = (Correct Answers &times; 25) + (Completion % &times; 6)
              </p>
              <ul className="text-muted-foreground text-[11px] space-y-1 list-disc pl-4 pt-1">
                <li><strong>25 Pts</strong> awarded per verified correct question answered.</li>
                <li><strong>6 Pts</strong> awarded per 1% curriculum modules completed.</li>
                <li>Capped at 1,200 points maximum per discipline.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
              <span className="font-bold text-foreground text-[11px] uppercase tracking-wider block">
                Cumulative Standing
              </span>
              <p className="font-mono text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                Total Scorecard = &sum;(Subject Points) + Player XP
              </p>
              <p className="text-[11px] text-muted-foreground">
                Reflects weighted licensure preparation across all quest arenas, mock examinations, streak consistency, and syllabus objectives.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL: Assign Guidance / Academic Advisor */}
      <AssignGuidanceModal
        isOpen={isGuidanceOpen}
        onClose={() => {
          setIsGuidanceOpen(false);
          setGuidancePrefill(null);
        }}
        student={activeStudent}
        initialSubject={guidancePrefill?.subject}
        initialReason={guidancePrefill?.reason}
      />

      {/* MODAL: Email Student Outreach */}
      {activeStudent && (
        <EmailStudentModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          student={activeStudent}
          defaultSubjectCategory={activeStudent.failingSubjects?.[0]}
        />
      )}
    </div>
  );
}

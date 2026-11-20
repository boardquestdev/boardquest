import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import { RequireAuth, PersistentSession, RedirectIfAuthenticated } from "@/features/auth";
import DashboardLayout from "./layout/DashboardLayout";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

// Lazy-loaded page components for optimal bundle splitting
const LoginPage = lazy(
  () => import("@/features/auth/pages/ReviewCenterLoginPage"),
);
const ForgotPasswordPage = lazy(
  () => import("@/features/auth/pages/ReviewCenterForgotPasswordPage"),
);
const ResetPasswordPage = lazy(
  () => import("@/features/auth/pages/ReviewCenterResetPasswordPage"),
);

const Dashboard = lazy(
  () => import("@/features/dashboard/pages/ReviewCenterDashboard"),
);
const SchoolYearsPage = lazy(
  () => import("@/features/students/pages/SchoolYearsPage"),
);
const SchoolYearStudentsPage = lazy(
  () => import("@/features/students/pages/SchoolYearStudentsPage"),
);
const AddStudentsPage = lazy(
  () => import("@/features/students/pages/AddStudentsPage"),
);
const SchedulesPage = lazy(
  () => import("@/features/schedules/pages/SchedulesPage"),
);
const ScoresDashboardPage = lazy(
  () => import("@/features/scores/pages/ScoresDashboardPage"),
);
const SubjectScoresPage = lazy(
  () => import("@/features/scores/pages/SubjectScoresPage"),
);
const AssessmentScoresPage = lazy(
  () => import("@/features/scores/pages/AssessmentScoresPage"),
);
const SettingsPage = lazy(
  () => import("@/features/settings/pages/SettingsPage"),
);
const NotificationsPage = lazy(
  () => import("@/features/notifications/pages/NotificationsPage"),
);

const Missing = lazy(() => import("@/features/misc/pages/Missing"));
const Unauthorized = lazy(() => import("@/features/misc/pages/Unauthorized"));

import { Navigate } from "react-router-dom";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";

function NavigateToActiveSchoolYear() {
  const { activeSchoolYear } = useActiveSchoolYear();
  return (
    <Navigate
      to={`/candidates/${encodeURIComponent(activeSchoolYear)}`}
      replace
    />
  );
}

function PageFallback() {
  return (
    <div className="flex h-64 w-full items-center justify-center font-sans text-sm text-muted-foreground animate-pulse">
      Loading...
    </div>
  );
}

import { useSystemThemeSync } from "@/hooks/useSystemThemeSync";

function App() {
  useSystemThemeSync();

  return (
    <TooltipProvider delayDuration={0}>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            {/* public routes */}
            <Route element={<RedirectIfAuthenticated />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
              <Route path="reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* private routes */}
            <Route element={<PersistentSession />}>
              <Route element={<DashboardLayout />}>
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={["REVIEW_CENTER_REPRESENTATIVE"]}
                    />
                  }
                >
                  <Route index element={<Dashboard />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route
                    path="candidates"
                    element={<NavigateToActiveSchoolYear />}
                  />
                  <Route
                    path="candidates/directory"
                    element={<NavigateToActiveSchoolYear />}
                  />
                  <Route path="candidates/add" element={<AddStudentsPage />} />
                  <Route
                    path="candidates/:schoolYear"
                    element={<SchoolYearStudentsPage />}
                  />
                  <Route
                    path="candidates/:schoolYear/add"
                    element={<AddStudentsPage />}
                  />
                  <Route
                    path="students"
                    element={<NavigateToActiveSchoolYear />}
                  />
                  <Route
                    path="students/directory"
                    element={<NavigateToActiveSchoolYear />}
                  />
                  <Route path="students/add" element={<AddStudentsPage />} />
                  <Route
                    path="students/:schoolYear"
                    element={<SchoolYearStudentsPage />}
                  />
                  <Route
                    path="students/:schoolYear/add"
                    element={<AddStudentsPage />}
                  />
                  <Route path="scores" element={<ScoresDashboardPage />} />
                  <Route
                    path="scores/:schoolYear"
                    element={<ScoresDashboardPage />}
                  />
                  <Route
                    path="scores/subject/:subjectSlug"
                    element={<SubjectScoresPage />}
                  />
                  <Route
                    path="scores/:schoolYear/subject/:subjectSlug"
                    element={<SubjectScoresPage />}
                  />
                  <Route
                    path="scores/assessment/:assessmentId"
                    element={<AssessmentScoresPage />}
                  />
                  <Route
                    path="scores/subject/:subjectSlug/assessment/:assessmentId"
                    element={<AssessmentScoresPage />}
                  />
                  <Route
                    path="scores/:schoolYear/subject/:subjectSlug/assessment/:assessmentId"
                    element={<AssessmentScoresPage />}
                  />
                  <Route path="calendar" element={<SchedulesPage />} />
                  <Route path="schedules" element={<SchedulesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
              </Route>
            </Route>

            {/* catch all route */}
            <Route path="unauthorized" element={<Unauthorized />} />
            <Route path="*" element={<Missing />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;

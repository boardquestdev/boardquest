import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, Navigate, useParams } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import {
  RequireAuth,
  PersistentSession,
  RedirectIfAuthenticated,
} from "@/features/auth";
import DashboardLayout from "./layout/DashboardLayout";
import { GlobalModalContainer } from "@/components/modal";
import { UserRole } from "@/types/question";
import { useSystemSettingsStore } from "@/features/system-settings";

// Lazy-loaded page components for optimal bundle splitting
const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const ForgotPasswordPage = lazy(
  () => import("@/features/auth/pages/ForgotPasswordPage"),
);
const ResetPasswordPage = lazy(
  () => import("@/features/auth/pages/ResetPasswordPage"),
);
const OnboardingPage = lazy(
  () => import("@/features/auth/pages/OnboardingPage"),
);
const Dashboard = lazy(() => import("@/features/dashboard/pages/Dashboard"));

const FacultyManagement = lazy(
  () => import("@/features/users/pages/UserManagement"),
);

const StudentManagement = lazy(
  () => import("@/features/students/pages/StudentManagement"),
);
const EnrollStudentPage = lazy(
  () => import("@/features/students/pages/EnrollStudentPage"),
);
const ViewStudent = lazy(() => import("@/features/students/pages/ViewStudent"));
const ExportStudentsPdfPage = lazy(
  () => import("@/features/students/pages/ExportStudentsPdfPage"),
);

const ReviewCenterManagement = lazy(
  () => import("@/features/review-center/pages/ReviewCenterManagement"),
);
const ReviewCenterDetailsPage = lazy(
  () => import("@/features/review-center/pages/ReviewCenterDetailsPage"),
);
const CalendarManagement = lazy(
  () => import("@/features/review-center/pages/CalendarManagement"),
);
const ExportReviewCenterPdfPage = lazy(
  () => import("@/features/review-center/pages/ExportReviewCenterPdfPage"),
);
const LogsManagement = lazy(
  () => import("@/features/logs/pages/LogsManagement"),
);
const NotificationsPage = lazy(
  () => import("@/features/notifications/pages/NotificationsPage"),
);

const SubjectManagement = lazy(
  () => import("@/features/subjects/pages/SubjectManagement"),
);
const SubjectDetailsPage = lazy(
  () => import("@/features/subjects/pages/SubjectDetailsPage"),
);
const SubjectTopicsPage = lazy(
  () => import("@/features/subjects/pages/SubjectTopicsPage"),
);

const QuestionBankPage = lazy(
  () => import("@/features/question-bank/pages/QuestionBankPage"),
);
const ReviewQuestions = lazy(
  () => import("@/features/question-bank/pages/ReviewQuestions"),
);
const AddQuestion = lazy(
  () => import("@/features/question-bank/pages/AddQuestion"),
);
function QuestionViewRedirect() {
  const { questionId } = useParams();
  return (
    <Navigate
      to={`/question-bank?viewQuestion=${questionId}`}
      replace
    />
  );
}
const FacultyEncodingTracker = lazy(
  () => import("@/features/encoding-tracker/pages/FacultyEncodingTracker"),
);
const ExportQuestionsPdfPage = lazy(
  () => import("@/features/question-bank/pages/ExportQuestionsPdfPage"),
);

const Analytics = lazy(
  () => import("@/features/analytics/pages/AnalyticsPage"),
);
const GameManagementPage = lazy(
  () => import("@/features/game-management/pages/GameManagementPage"),
);
const LeaderboardPage = lazy(
  () => import("@/features/leaderboard/pages/LeaderboardPage"),
);
const Settings = lazy(() => import("@/features/settings/pages/Settings"));
const ProfileSettings = lazy(
  () => import("@/features/settings/pages/ProfileSettings"),
);
const SystemSettingsPage = lazy(
  () => import("@/features/system-settings/pages/SystemSettingsPage"),
);

const Missing = lazy(() => import("@/features/misc/pages/Missing"));
const Unauthorized = lazy(() => import("@/features/misc/pages/Unauthorized"));

function PageFallback() {
  return (
    <div className="flex h-64 w-full items-center justify-center font-sans text-sm text-muted-foreground animate-pulse">
      Loading...
    </div>
  );
}

function App() {
  useEffect(() => {
    useSystemSettingsStore.getState().initTheme();
  }, []);

  return (
    <>
    <ErrorBoundary>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            {/* public / guest routes */}
            <Route element={<RedirectIfAuthenticated />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
              <Route path="reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* private routes */}
            <Route element={<PersistentSession />}>
              <Route path="onboarding" element={<OnboardingPage />} />
              <Route element={<DashboardLayout />}>
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route path="/" element={<Dashboard />} />
                </Route>

                {/* Faculty Management Routes
                
                Managed by SUPERADMIN, ADMIN and TEAMLEAD
                
                */}

                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                      ]}
                    />
                  }
                >
                  <Route
                    path="faculty-management"
                    element={<Navigate to="/settings?tab=users" replace />}
                  />
                  <Route
                    path="faculty-management/create"
                    element={<Navigate to="/settings?tab=users&create=true" replace />}
                  />
                  <Route
                    path="faculty-management/view/:facultyId"
                    element={<Navigate to="/settings?tab=users" replace />}
                  />
                  <Route
                    path="faculty-management/import"
                    element={<Navigate to="/settings?tab=users&create=true" replace />}
                  />
                </Route>

                {/* Student Directory & Profile - Accessible by SUPERADMIN, ADMIN, TEAMLEAD, and TEACHER */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route
                    path="student-management"
                    element={<StudentManagement />}
                  />
                  <Route
                    path="student-management/export-pdf"
                    element={<ExportStudentsPdfPage />}
                  />
                  <Route
                    path="student-management/:studentId"
                    element={<ViewStudent />}
                  />
                  <Route
                    path="students"
                    element={<Navigate to="/student-management" replace />}
                  />
                  <Route
                    path="students/:studentId"
                    element={<Navigate to="/student-management" replace />}
                  />
                </Route>

                {/* Student Enrollment - Accessible by ADMIN, TEAMLEAD, and TEACHER */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route
                    path="student-management/create"
                    element={<Navigate to="/settings?tab=add-student" replace />}
                  />
                  <Route
                    path="student-management/import"
                    element={
                      <Navigate
                        to="/settings?tab=add-student&mode=bulk"
                        replace
                      />
                    }
                  />
                </Route>

                {/* Review Center Management Routes
                
                Managed by ADMIN and TEAMLEAD
                
                */}

                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                      ]}
                    />
                  }
                >
                  <Route
                    path="review-center"
                    element={<ReviewCenterManagement />}
                  />
                  <Route
                    path="review-center/:reviewCenterId/export-pdf"
                    element={<ExportReviewCenterPdfPage />}
                  />
                  <Route
                    path="review-center/:reviewCenterId"
                    element={<ReviewCenterDetailsPage />}
                  />
                  <Route
                    path="review-center-management"
                    element={<ReviewCenterManagement />}
                  />
                  <Route
                    path="review-center-management/:reviewCenterId/export-pdf"
                    element={<ExportReviewCenterPdfPage />}
                  />
                  <Route
                    path="review-center-management/:reviewCenterId"
                    element={<ReviewCenterDetailsPage />}
                  />
                </Route>

                {/* Academic Calendar Route (Viewable by Teachers, Deans, Team Leads, and Superadmins) */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route
                    path="calendar-management"
                    element={<CalendarManagement />}
                  />
                </Route>

                {/* Logs Management Routes
                
                Managed by SUPERADMIN and ADMIN
                
                */}

                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[UserRole.SUPERADMIN, UserRole.DEAN]}
                    />
                  }
                >
                  <Route path="logs-management" element={<LogsManagement />} />
                </Route>

                {/* Question Bank Routes
                
                Managed by ADMIN, TEAMLEAD and TEACHER
                
                */}

                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route
                    path="subject-management"
                    element={<SubjectManagement />}
                  />
                  <Route
                    path="subject-management/:categoryId"
                    element={<SubjectDetailsPage />}
                  />
                  <Route
                    path="subject-management/view/:categoryId"
                    element={<SubjectDetailsPage />}
                  />
                  <Route
                    path="subject-management/:categoryId/topics"
                    element={<SubjectTopicsPage />}
                  />
                  <Route
                    path="subject-management/view/:categoryId/topics"
                    element={<SubjectTopicsPage />}
                  />
                  <Route path="question-bank" element={<QuestionBankPage />} />
                  <Route
                    path="question-bank/questions"
                    element={<QuestionBankPage />}
                  />
                  <Route
                    path="question-bank/my-questions"
                    element={<QuestionBankPage />}
                  />
                  <Route
                    element={
                      <RequireAuth
                        allowedRoles={[
                          UserRole.SUPERADMIN,
                          UserRole.DEAN,
                          UserRole.TEAMLEAD,
                        ]}
                      />
                    }
                  >
                    <Route
                      path="question-bank/review"
                      element={<ReviewQuestions />}
                    />
                    <Route
                      path="question-bank/review-questions"
                      element={<ReviewQuestions />}
                    />
                    <Route
                      path="question-bank/encoding-tracker"
                      element={<FacultyEncodingTracker />}
                    />
                    <Route
                      path="question-bank/tracker"
                      element={<FacultyEncodingTracker />}
                    />
                    <Route
                      path="encoding-tracker"
                      element={<FacultyEncodingTracker />}
                    />
                  </Route>
                  <Route
                    path="question-bank/bank"
                    element={<QuestionBankPage />}
                  />
                  <Route
                    path="question-bank/shared-library"
                    element={<QuestionBankPage />}
                  />
                  <Route
                    path="question-bank/export-pdf"
                    element={<ExportQuestionsPdfPage />}
                  />
                  <Route
                    path="question-bank/create"
                    element={<AddQuestion />}
                  />
                  <Route
                    path="question-bank/edit/:questionId"
                    element={<Navigate to="/question-bank" replace />}
                  />
                  <Route
                    path="question-bank/view/:questionId"
                    element={<QuestionViewRedirect />}
                  />
                  <Route
                    path="question-bank/:questionId"
                    element={<QuestionViewRedirect />}
                  />
                  <Route
                    path="question-bank/import"
                    element={<Navigate to="/question-bank/create?tab=bulk" replace />}
                  />
                  <Route
                    path="question-bank/add"
                    element={<Navigate to="/question-bank/create" replace />}
                  />
                </Route>

                {/* Analytics - Accessible by SUPERADMIN, ADMIN, TEAMLEAD, and TEACHER */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route path="analytics" element={<Analytics />} />
                </Route>

                {/* Game Management - Restricted to SuperAdmin and Dean */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[UserRole.SUPERADMIN, UserRole.DEAN]}
                    />
                  }
                >
                  <Route
                    path="game-management"
                    element={<Navigate to="/settings?tab=game-management" replace />}
                  />
                  <Route
                    path="game-management/ranks"
                    element={<Navigate to="/settings?tab=game-management&gameTab=ranks" replace />}
                  />
                  <Route
                    path="game-management/badges"
                    element={<Navigate to="/settings?tab=game-management&gameTab=badges" replace />}
                  />
                </Route>

                {/* Leaderboards - Accessible by SuperAdmin, Dean, and Teamlead */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER
                      ]}
                    />
                  }
                >
                  <Route path="leaderboards" element={<LeaderboardPage />} />
                </Route>

                {/* System Settings - Restricted to SuperAdmin and Dean */}
                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[UserRole.SUPERADMIN, UserRole.DEAN]}
                    />
                  }
                >
                  <Route
                    path="system-settings"
                    element={<SystemSettingsPage />}
                  />
                </Route>

                <Route
                  element={
                    <RequireAuth
                      allowedRoles={[
                        UserRole.SUPERADMIN,
                        UserRole.DEAN,
                        UserRole.TEAMLEAD,
                        UserRole.TEACHER,
                      ]}
                    />
                  }
                >
                  <Route path="settings" element={<Settings />} />
                  <Route
                    path="settings/users"
                    element={<Navigate to="/settings?tab=users" replace />}
                  />
                  <Route
                    path="settings/add-subject"
                    element={<Navigate to="/settings?tab=add-subject" replace />}
                  />
                  <Route
                    path="settings/add-student"
                    element={<Navigate to="/settings?tab=add-student" replace />}
                  />
                  <Route
                    path="settings/game-management"
                    element={<Navigate to="/settings?tab=game-management" replace />}
                  />
                </Route>

                <Route path="profile-settings" element={<ProfileSettings />} />
                <Route path="notifications" element={<NotificationsPage />} />
              </Route>
            </Route>

            {/* catch all route */}
            <Route path="*" element={<Missing />} />
            <Route path="unauthorized" element={<Unauthorized />} />
          </Route>
        </Routes>
      </Suspense>
    </ErrorBoundary>
      <GlobalModalContainer />
    </>
  );
}

export default App;

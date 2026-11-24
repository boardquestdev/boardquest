import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { NavItemProps } from "@/types/sidebarMenuItems";
import useAuth from "@/hooks/useAuth";
import {
  Sidebar as UISidebar,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { usePendingReviewCount, useMyPendingRevisionCount } from "@/features/question-bank";
import { useCalendarStore } from "@/features/review-center/components/calendar";
import { useSystemSettingsStore } from "@/features/system-settings";
import { SidebarBrand } from "./sidebar-brand";
import { SidebarNavList } from "./sidebar-nav-list";
import {
  CalendarSubView,
  SystemSettingsSubView,
  StudentExportSubView,
  QuestionExportSubView,
  ReviewCenterExportSubView,
} from "./sidebar-sub-views";
import { NavUser } from "./nav-user";

export interface SidebarProps {
  navItem: NavItemProps[];
  logout?: () => void;
}

export function Sidebar({ navItem, logout: logoutProp }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { auth, logout: authLogout } = useAuth();
  const logout = logoutProp || authLogout;

  const user = auth?.data?.user || auth?.user;
  const currentUserId = user?.id || (auth as any)?.data?.id;
  const userName = user?.name || "Admin User";
  const userEmail = user?.email || "admin@boardquest.edu.ph";
  const currentUserRole = user?.role;

  const isReviewerRole = ["superadmin", "dean", "teamlead"].includes(
    (currentUserRole || "").toLowerCase(),
  );

  const canManageCalendar = [
    "superadmin",
    "dean",
    "teamlead",
    "teacher",
  ].includes((currentUserRole || "").toLowerCase());

  const { totalQuestions, authorsCount } = usePendingReviewCount({
    enabled: isReviewerRole,
  });

  const { pendingRevisionCount } = useMyPendingRevisionCount(currentUserId);

  const getPortalTitle = (role?: string) => {
    switch (role?.toUpperCase()) {
      case "SUPERADMIN":
        return "Super Admin Portal";
      case "DEAN":
        return "Dean Portal";
      case "TEAMLEAD":
        return "Team Lead Portal";
      case "TEACHER":
      default:
        return "Faculty Portal";
    }
  };

  const portalTitle = getPortalTitle(currentUserRole);

  const isCalendarRoute =
    location.pathname === "/calendar-management" ||
    location.pathname.startsWith("/calendar");

  const { showCalendarSubSidebar, setShowCalendarSubSidebar } = useCalendarStore();
  const isShowingCalendarSubSidebar = isCalendarRoute && showCalendarSubSidebar;

  const isSystemSettingsRoute =
    location.pathname === "/system-settings" ||
    location.pathname.startsWith("/system-settings");

  const {
    settings,
    showSystemSettingsSubSidebar,
    setShowSystemSettingsSubSidebar,
    initTheme,
  } = useSystemSettingsStore();
  const isShowingSystemSettingsSubSidebar =
    isSystemSettingsRoute && showSystemSettingsSubSidebar;

  const isStudentExportRoute =
    location.pathname === "/student-management/export-pdf" ||
    location.pathname.startsWith("/student-management/export");

  const isQuestionExportRoute =
    location.pathname === "/question-bank/export-pdf" ||
    location.pathname.startsWith("/question-bank/export");

  const isReviewCenterExportRoute =
    location.pathname.includes("/export-pdf") &&
    (location.pathname.startsWith("/review-center") ||
      location.pathname.startsWith("/review-center-management"));

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <UISidebar collapsible="icon" className="font-sans border-none">
      {/* Brand Header */}
      <SidebarBrand
        logoUrl={settings.logoUrl}
        systemName={settings.systemName}
        portalTitle={portalTitle}
      />

      {/* Main Content & Sub-sidebars */}
      {isShowingCalendarSubSidebar ? (
        <CalendarSubView
          canManage={canManageCalendar}
          onBack={() => setShowCalendarSubSidebar(false)}
          onOpen={() => setShowCalendarSubSidebar(true)}
        />
      ) : isShowingSystemSettingsSubSidebar ? (
        <SystemSettingsSubView
          onBack={() => setShowSystemSettingsSubSidebar(false)}
          onOpen={() => setShowSystemSettingsSubSidebar(true)}
        />
      ) : isStudentExportRoute ? (
        <StudentExportSubView
          onBack={() => navigate("/student-management")}
        />
      ) : isQuestionExportRoute ? (
        <QuestionExportSubView
          onBack={() => navigate("/question-bank")}
        />
      ) : isReviewCenterExportRoute ? (
        <ReviewCenterExportSubView
          onBack={() =>
            window.history.length > 1
              ? navigate(-1)
              : navigate("/review-center")
          }
        />
      ) : (
        <SidebarNavList
          navItem={navItem}
          location={location}
          authorsCount={authorsCount}
          totalQuestions={totalQuestions}
          pendingRevisionCount={pendingRevisionCount}
        />
      )}

      {/* User Footer */}
      <SidebarFooter className="border-0 p-2">
        <NavUser
          user={{
            name: userName,
            email: userEmail,
            avatar: user?.avatarUrl || "",
          }}
          logout={logout}
          accountPath="/profile-settings"
          notificationsPath="/notifications"
          settingsPath={
            ["SUPERADMIN", "DEAN", "TEAMLEAD", "TEACHER"].includes(
              (currentUserRole || "").toUpperCase(),
            )
              ? "/settings"
              : undefined
          }
        />
      </SidebarFooter>
    </UISidebar>
  );
}

export default Sidebar;

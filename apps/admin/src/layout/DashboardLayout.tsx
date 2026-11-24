import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/custom/sidebar/Sidebar";
import useAuth from "../hooks/useAuth";
import { adminNavItem } from "../utils/menu-list/adminSiderbarMenuList";
import { teacherNavItem } from "../utils/menu-list/teacherSidebarMenulist";
import { teamLeadNavItem } from "../utils/menu-list/teamLeadSidebarMenuList";
import { superAdminNavItem } from "../utils/menu-list/superAdminSidebarMenuList";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import HeaderBreadcrumb from "../components/custom/breadcrumb/HeaderBreadcrumb";
import { NotificationDropdown } from "@/features/notifications";
import { SystemSearchBar } from "../components/custom/search/SystemSearchBar";
import usePusherNotifications from "../hooks/usePusherNotifications";
import { cn } from "@/lib/utils";
import { CreateQuestionModal } from "@/features/question-bank";
import { useEditQuestionModalStore } from "@/store/QuestionBankStore";
import { useQueryClient } from "@tanstack/react-query";

function GlobalEditQuestionSheet() {
  const { isOpen, editingQuestion, closeEditModal } = useEditQuestionModalStore();
  const queryClient = useQueryClient();

  if (!isOpen || !editingQuestion) return null;

  return (
    <CreateQuestionModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) closeEditModal();
      }}
      initialData={editingQuestion as any}
      onQuestionCreated={() => {
        queryClient.invalidateQueries({ queryKey: ["questions"] });
        queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-questions"] });
        queryClient.invalidateQueries({ queryKey: ["questionDetail"] });
        closeEditModal();
      }}
    />
  );
}

function DashboardContentFallback() {
  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center p-12 text-muted-foreground gap-3">
      <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-semibold animate-pulse">Loading view...</span>
    </div>
  );
}

const sidebarMenuMap: Record<string, any[]> = {
  superadmin: superAdminNavItem,
  dean: adminNavItem,
  teacher: teacherNavItem,
  teamlead: teamLeadNavItem,
};

function DashboardLayout() {
  usePusherNotifications();
  const location = useLocation();
  const { auth, logout } = useAuth();
  const currentUser = auth?.data?.user || auth?.user;
  const userRole = currentUser?.role?.toLowerCase();
  const currentNavItems = sidebarMenuMap[userRole as string] || [];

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

  const isExportRoute =
    isStudentExportRoute || isQuestionExportRoute || isReviewCenterExportRoute;

  const isCalendarRoute =
    location.pathname === "/calendar-management" ||
    location.pathname.startsWith("/calendar");

  const sidebarWidth = isExportRoute ? "280px" : "250px";

  return (
    <SidebarProvider
      style={{ "--sidebar-width": sidebarWidth } as React.CSSProperties}
    >
      <Sidebar navItem={currentNavItems} logout={logout} />

      <main className="flex flex-col flex-1 w-full bg-background h-screen overflow-hidden p-0 md:p-2 md:ps-0">
        <header className=" px-3 bg-background flex items-center justify-between shrink-0 sticky top-0 z-10 mb-1.5 font-sans">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground cursor-pointer shrink-0" />
            <Separator orientation="vertical" className="h-4 my-auto mx-1 shrink-0" />
            <HeaderBreadcrumb />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <SystemSearchBar />
            <Separator orientation="vertical" className="h-4 my-auto mx-0.5 hidden sm:block" />
            <NotificationDropdown />
          </div>
        </header>
        <div className="md:border md:border-border rounded-md overflow-hidden flex flex-col flex-1 min-h-0 min-w-0 bg-background">
          <div
            className={cn(
              "flex-1 min-h-0 min-w-0 flex flex-col [scrollbar-gutter:stable]",
              isCalendarRoute || isExportRoute ? "overflow-hidden" : "overflow-y-auto"
            )}
          >
            <Suspense fallback={<DashboardContentFallback />}>
              <div
                className={cn(
                  "w-full max-w-7xl mx-auto flex-1 flex flex-col",
                  (isCalendarRoute || isExportRoute) && "h-full overflow-hidden min-h-0 min-w-0",
                  isExportRoute && "max-w-none mx-0"
                )}
              >
                <Outlet />
              </div>
            </Suspense>
          </div>
        </div>
      </main>
      <GlobalEditQuestionSheet />
    </SidebarProvider>
  );
}

export default DashboardLayout;

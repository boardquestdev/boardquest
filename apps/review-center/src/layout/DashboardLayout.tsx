import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/components/custom/sidebar/Sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import HeaderBreadcrumb from "@/components/custom/breadcrumb/HeaderBreadcrumb";
import { SystemSearchBar } from "@/components/custom/search/SystemSearchBar";
import { NotificationDropdown } from "@/features/notifications";
import { FirstLoginDialog } from "@/features/auth";
import useNotificationStream from "@/hooks/useNotificationStream";
import { cn } from "@/lib/utils";

function DashboardContentFallback() {
  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center p-12 text-muted-foreground gap-3">
      <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-semibold animate-pulse">Loading view...</span>
    </div>
  );
}

export function DashboardLayout() {
  useNotificationStream();
  const location = useLocation();

  const isCalendarRoute =
    location.pathname === "/calendar" ||
    location.pathname === "/schedules" ||
    location.pathname.startsWith("/calendar") ||
    location.pathname.startsWith("/schedules");

  const sidebarWidth = "240px";

  return (
    <SidebarProvider
      style={{ "--sidebar-width": sidebarWidth } as React.CSSProperties}
    >
      <Sidebar />

      <main className="flex flex-col flex-1 w-full bg-background h-screen overflow-hidden p-0 md:p-2 md:ps-0">
        {/* Top Header Bar matching admin */}
        <div className="h-10 sm:h-11 px-3 bg-background border-border/70 flex items-center justify-between shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <SidebarTrigger />
            <div className="hidden md:flex items-center gap-2.5">
              <Separator orientation="vertical" className="h-3.5 bg-border/80" />
              <HeaderBreadcrumb />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SystemSearchBar />
            <NotificationDropdown />
          </div>
        </div>

        {/* Content Container matching admin with rounded-xl border and centered scrollable content */}
        <div className="md:border md:border-border h-full rounded-xl overflow-hidden flex flex-col flex-1 min-h-0 min-w-0 bg-background">
          <div
            className={cn(
              "flex-1 min-h-0 min-w-0 flex flex-col",
              isCalendarRoute ? "overflow-hidden" : "overflow-y-auto"
            )}
          >
            <Suspense fallback={<DashboardContentFallback />}>
              {isCalendarRoute ? (
                <div className="flex-1 min-h-0 h-full w-full flex flex-col overflow-hidden p-3 sm:p-4">
                  <Outlet />
                </div>
              ) : (
                <div className="w-full max-w-6xl mx-auto p-4 md:p-6 flex-1 flex flex-col">
                  <Outlet />
                </div>
              )}
            </Suspense>
          </div>
        </div>
      </main>

      <FirstLoginDialog />
    </SidebarProvider>
  );
}

export default DashboardLayout;

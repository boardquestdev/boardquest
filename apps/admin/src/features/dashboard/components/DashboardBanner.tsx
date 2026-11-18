import { Link } from "react-router-dom";
import { Plus, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import appContent from "@/constants/appContent";
import useRoleFlags from "@/hooks/useRoleFlags";

export function DashboardBanner() {
  const { isTeacher, isDean, isSuperAdmin, isTeamLead, currentUser } = useRoleFlags();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return appContent.dashboard.banner.greetings.morning;
    if (hour < 18) return appContent.dashboard.banner.greetings.afternoon;
    return appContent.dashboard.banner.greetings.evening;
  };

  const getPortalDescription = () => {
    if (isTeacher) return appContent.dashboard.banner.descriptions.TEACHER;
    if (isDean) return appContent.dashboard.banner.descriptions.DEAN;
    if (isSuperAdmin) return appContent.dashboard.banner.descriptions.SUPERADMIN;
    if (isTeamLead) return appContent.dashboard.banner.descriptions.TEAMLEAD;
    return appContent.dashboard.banner.descriptions.TEAMLEAD;
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans pb-1">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
          {getGreeting()}, {currentUser?.name}
        </h1>
        {/* <p className="text-xs text-muted-foreground">
          {getPortalDescription()}
        </p> */}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button asChild >
          <Link to="/question-bank">
            <Plus className="size-3.5" />
            {appContent.dashboard.banner.actions.addNewQuestion || "Add Question"}
          </Link>
        </Button>
        <Button asChild variant="outline" >
          <Link to="/student-management">
            <GraduationCap className="size-3.5 text-primary" />
            {appContent.dashboard.banner.actions.studentRoster || "Students"}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default DashboardBanner;

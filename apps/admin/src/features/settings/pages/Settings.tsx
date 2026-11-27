import { useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import SettingsHeader from "../components/SettingsHeader";
import AppearanceSettings from "../components/AppearanceSettings";
import NotificationSettings from "../components/NotificationSettings";
import UserManagement from "@/features/users/pages/UserManagement";
import AddSubjectSection from "../components/AddSubjectSection";
import AddStudentSection from "../components/AddStudentSection";
import GameManagementPage from "@/features/game-management/pages/GameManagementPage";
import useRoleFlags from "@/hooks/useRoleFlags";

function Settings() {
  const { isStaff, isDeanOrSuperAdmin } = useRoleFlags();
  const [searchParams] = useSearchParams();

  // Tab mapping
  const tabParam = searchParams.get("tab");
  let activeTab:
    | "general"
    | "users"
    | "add-subject"
    | "add-student"
    | "game-management" = "general";

  if (isStaff) {
    if (tabParam === "users") activeTab = "users";
    else if (tabParam === "add-subject" || tabParam === "subjects")
      activeTab = "add-subject";
    else if (tabParam === "add-student" || tabParam === "students")
      activeTab = "add-student";
    else if (
      (tabParam === "game-management" ||
        tabParam === "game" ||
        tabParam === "games") &&
      isDeanOrSuperAdmin
    )
      activeTab = "game-management";
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground">
      {/* Header - matches UserHeader / GameManagementHeader */}
      {activeTab === "general" && <SettingsHeader />}

      {/* Tab 1: General (Centered single Card containing Appearance & Notifications without separators) */}
      {activeTab === "general" && (
        <Card className="w-full max-w-4xl mx-auto min-w-0">
          <CardContent className="flex flex-col gap-10">
            <AppearanceSettings />
            <NotificationSettings />
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Users Management */}
      {activeTab === "users" && isStaff && (
        <div className="w-full min-w-0">
          <UserManagement embedded />
        </div>
      )}

      {/* Tab 3: Add Subject */}
      {activeTab === "add-subject" && isStaff && (
        <div className="w-full min-w-0">
          <AddSubjectSection />
        </div>
      )}

      {/* Tab 4: Add Student */}
      {activeTab === "add-student" && isStaff && (
        <div className="w-full min-w-0">
          <AddStudentSection />
        </div>
      )}

      {/* Tab 5: Game Management */}
      {activeTab === "game-management" && isDeanOrSuperAdmin && (
        <div className="w-full min-w-0">
          <GameManagementPage embedded />
        </div>
      )}
    </div>
  );
}

export default Settings;

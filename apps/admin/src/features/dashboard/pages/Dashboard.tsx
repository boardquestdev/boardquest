import { useState } from "react";
import useRoleFlags from "@/hooks/useRoleFlags";
import { DashboardBanner } from "../components/DashboardBanner";
import { DashboardKpiCards } from "../components/KPICards/DashboardKpiCards";
import { SubjectOverviewSection } from "../components/SubjectOverviewSection";
import { FacultyRosterCard } from "../components/FacultyRosterCard";
import { SystemAuditLogsCard } from "../components/SystemAuditLogsCard";
import { FacultyEncodingWatchCard } from "../components/FacultyEncodingWatchCard";
import { InactiveStudentsWatchCard } from "../components/InactiveStudentsWatchCard";
import { CalendarPaceLagCard } from "../components/CalendarPaceLagCard";
import { NudgeTeacherModal } from "@/features/question-bank/components/tracker/NudgeTeacherModal";
import { AssignGuidanceModal } from "@/features/students/components/AssignGuidanceModal";
import type { FacultyTrackItem } from "@/features/question-bank/types/encodingTracker.types";
import type { Student } from "@/features/students/types/types";

export default function Dashboard() {
  const { isSuperAdmin, isDean, isTeamLead } = useRoleFlags();
  const canViewOversight = isSuperAdmin || isDean || isTeamLead;

  const [nudgeItem, setNudgeItem] = useState<FacultyTrackItem | null>(null);
  const [guidanceStudent, setGuidanceStudent] = useState<Student | null>(null);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full font-sans bg-background text-foreground pb-12">
      {/* Region 1: Welcome Banner & Quick Actions */}
      <DashboardBanner />

      {/* Region 2: Key Performance Indicators */}
      <section className="space-y-3">
        <DashboardKpiCards />
      </section>

      {/* Region 3: Licensure Exam Domain Performance Overview */}
      <section className="space-y-3">
        <SubjectOverviewSection />
      </section>

      {/* Region 4: Academic Oversight & Early Intervention */}
      {canViewOversight && (
        <section className="space-y-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FacultyEncodingWatchCard
            onNudgeClick={(item) => setNudgeItem(item)}
          />
          <InactiveStudentsWatchCard
            onInterveneClick={(student) => setGuidanceStudent(student)}
          />
          <CalendarPaceLagCard
            onInterveneClick={(student) => setGuidanceStudent(student)}
          />
        </section>
      )}

      {/* Region 5: System Activity & Governance (SuperAdmin) */}
      {/* {isSuperAdmin && (
        <section className="space-y-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FacultyRosterCard />
          <SystemAuditLogsCard />
        </section>
      )} */}

      {/* Region 6: Direct Action Overlays */}
      <NudgeTeacherModal
        isOpen={Boolean(nudgeItem)}
        onClose={() => setNudgeItem(null)}
        item={nudgeItem}
      />

      <AssignGuidanceModal
        isOpen={Boolean(guidanceStudent)}
        onClose={() => setGuidanceStudent(null)}
        student={guidanceStudent}
      />
    </div>
  );
}

import { StudentLearningHabitsCard } from "./StudentLearningHabitsCard";
import { StudentStudyTargetPeriodCard } from "./StudentStudyTargetPeriodCard";
import type { Student } from "../../types/types";

interface StudentCalendarTabProps {
  student: Student;
  onAssignGuidance?: () => void;
  onReachOut?: () => void;
}

export function StudentCalendarTab({
  student,
}: StudentCalendarTabProps) {
  return (
    <div className="animate-in fade-in duration-200 flex flex-col gap-4 font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column (Span 5): Study Period Targets (Calendar Pinpoints & Month Switcher) */}
        <div className="lg:col-span-5">
          <StudentLearningHabitsCard student={student} />
        </div>

        {/* Right Column (Span 7): Study Target Period & Objectives Breakdown */}
        <div className="lg:col-span-7">
          <StudentStudyTargetPeriodCard student={student} />
        </div>
      </div>
    </div>
  );
}

export default StudentCalendarTab;

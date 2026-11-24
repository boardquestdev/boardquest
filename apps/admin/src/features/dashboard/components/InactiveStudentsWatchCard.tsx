import { useState, useMemo } from "react";
import { UserX, Clock } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useStudents } from "@/features/students/api/useStudent";
import type { Student } from "@/features/students/types/types";
import {
  WatchlistCard,
  WatchlistCardItem,
} from "./WatchlistCard";

interface InactiveStudentsWatchCardProps {
  onInterveneClick?: (student: Student) => void;
  limit?: number;
  viewLink?: string;
  viewLabel?: string;
}

export function InactiveStudentsWatchCard({
  onInterveneClick: _onInterveneClick,
  limit = 4,
  viewLink = "/student-management?tab=DORMANT",
  viewLabel = "View",
}: InactiveStudentsWatchCardProps) {
  const [activeTab, setActiveTab] = useState<string>("0");

  const { data, isLoading } = useStudents({
    engagement: "DORMANT",
    take: 20,
  });

  const students = useMemo(() => data?.students || [], [data?.students]);
  const dormantCount = students.length;

  const count7Days = useMemo(
    () =>
      students.filter(
        (s) => (s.engagement?.daysSinceLastActive ?? 0) >= 7,
      ).length,
    [students],
  );

  const count14Days = useMemo(
    () =>
      students.filter(
        (s) => (s.engagement?.daysSinceLastActive ?? 0) >= 14,
      ).length,
    [students],
  );

  const minDaysFilter = Number(activeTab) || 0;

  // Filter by minDays if selected, then sort descending by daysSinceLastActive
  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const days = s.engagement?.daysSinceLastActive ?? 0;
        return days >= minDaysFilter;
      })
      .sort((a, b) => {
        const daysA = a.engagement?.daysSinceLastActive ?? 0;
        const daysB = b.engagement?.daysSinceLastActive ?? 0;
        return daysB - daysA;
      });
  }, [students, minDaysFilter]);

  const displayStudents = useMemo(
    () => filteredStudents.slice(0, limit),
    [filteredStudents, limit],
  );

  return (
    <WatchlistCard
      icon={UserX}
      iconBgClassName="bg-primary/10 text-primary"
      title="Dormant Students"
      viewLink={viewLink}
      viewLabel={viewLabel}
      headerControl={
        <Select value={activeTab} onValueChange={setActiveTab}>
          <SelectTrigger
            size="sm"
            className="h-6 text-xs px-2 gap-1 border-border/80 bg-muted/40 font-medium shrink-0 cursor-pointer"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="0" className="text-xs cursor-pointer">
              All 
            </SelectItem>
            <SelectItem value="7" className="text-xs cursor-pointer">
              7+ Days 
            </SelectItem>
            <SelectItem value="14" className="text-xs cursor-pointer">
              14+ Days
            </SelectItem>
          </SelectContent>
        </Select>
      }
      headerLink={{
        to: "/student-management",
        label: "Roster",
      }}
      isLoading={isLoading}
      isEmpty={displayStudents.length === 0}
      emptyState={{
        title: "No Dormant Students Found",
        description:
          minDaysFilter > 0
            ? `No students have been inactive for more than ${minDaysFilter} days.`
            : "All enrolled students are actively engaging with board exam review modules.",
      }}
    >
      {displayStudents.map((student) => {
        const daysSince = student.engagement?.daysSinceLastActive ?? 0;
        const isSevere = daysSince >= 14;
        const initials = (student.name || "S")
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase();

        const hasGuidance =
          student.activeGuidance ||
          (student.guidanceAssignments || []).some(
            (g: { status?: string }) =>
              String(g.status).toUpperCase() === "PENDING" ||
              String(g.status).toUpperCase() === "IN_PROGRESS",
          );

        return (
          <WatchlistCardItem
            key={student.id}
            variant="default"
            avatar={
              <Avatar className="size-7 border border-primary/20 shrink-0">
                <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary uppercase">
                  {initials}
                </AvatarFallback>
              </Avatar>
            }
            title={student.name}
            subtitle={student.email}
            badges={
              <>
                <Badge
                  variant="outline"
                  className="text-xs font-medium gap-1.5 px-2 py-0.5 border-border/80 bg-muted/40 text-foreground"
                >
                  <Clock
                    className={cn(
                      "size-3 shrink-0",
                      isSevere
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground/70",
                    )}
                  />
                  <span className="text-muted-foreground">
                    {daysSince > 0 ? `${daysSince}d inactive` : "No activity"}
                  </span>
                </Badge>

                {hasGuidance && (
                  <Badge
                    variant="secondary"
                    className="text-xs px-1.5 py-0 font-medium"
                    title="Assigned for guidance"
                  >
                    Guided
                  </Badge>
                )}
              </>
            }
          />
        );
      })}
    </WatchlistCard>
  );
}

export default InactiveStudentsWatchCard;

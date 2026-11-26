import { useNavigate } from "react-router-dom";
import { MoreHorizontal, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { KpiInfoPopover } from "@/components/custom/kpi-card/KpiInfoPopover";
import {
  kpiContentForAdmin,
  kpiContentForTeachers,
} from "./list/kpiCardContent";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useDashboardQuestionStats } from "../../api/useDashboardQuestions";
import { useSubjects } from "@/features/users";
import { useStudents } from "@/features/students";
import { useUsers } from "@/features/users";
import { useMyEncodingProgress } from "@/features/encoding-tracker";
import {
  Card,
  CardHeader,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function DashboardKpiCards() {
  const navigate = useNavigate();
  const { isTeacher, currentUser } = useRoleFlags();

  const authorId = isTeacher
    ? currentUser?.id || (currentUser as any)?._id
    : undefined;

  // Colocated queries for KPI metrics
  const { data: statsData, isLoading: isStatsLoading } =
    useDashboardQuestionStats(authorId);
  const { data: dbCategories = [] } = useSubjects();
  const { data: studentData, isLoading: isStudentsLoading } = useStudents({
    skip: 0,
    take: 1,
    mode: "compact",
  });
  const { data: facultyData, isLoading: isFacultiesLoading } = useUsers({
    limit: 1,
    status: "ACTIVE",
    excludeExternal: true,
  });
  const { data: myProgress, isLoading: isProgressLoading } = useMyEncodingProgress(
    undefined,
    { enabled: isTeacher }
  );

  const teacherAuthoredCount = statsData?.teacherAuthoredCount ?? 0;
  const totalQuestions = isTeacher
    ? (statsData?.teacherAuthoredCount ?? 0)
    : (statsData?.totalQuestions ?? 0);

  const handledCategoriesCount = Array.isArray(dbCategories)
    ? dbCategories.length
    : currentUser?.handledCategories?.length || 0;

  const totalStudents =
    (studentData as any)?.total ??
    (Array.isArray(studentData)
      ? studentData.length
      : (studentData as any)?.students?.length || 0);
  const totalFaculties =
    (facultyData as any)?.total ??
    (Array.isArray(facultyData)
      ? facultyData.length
      : (facultyData as any)?.faculties?.length || 0);

  const questionQuota = myProgress?.overall?.totalTarget ?? 0;
  const remainingQuestions = myProgress?.overall?.remainingCount ?? 0;

  const isDataLoading = isTeacher
    ? isStatsLoading || isStudentsLoading || isProgressLoading
    : isStatsLoading || isStudentsLoading || isFacultiesLoading;

  const formatCount = (count: number) => {
    if (count >= 0 && count < 10) {
      return `0${count}`;
    }
    return count.toLocaleString();
  };

  const cards = isTeacher
    ? kpiContentForTeachers(
        teacherAuthoredCount,
        handledCategoriesCount,
        totalStudents,
        questionQuota,
        remainingQuestions,
      )
    : kpiContentForAdmin(
        totalQuestions,
        handledCategoriesCount,
        totalStudents,
        totalFaculties,
      );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 font-sans">
      {cards.map((card) => {
        const IconComponent = card.icon;

        return (
          <Card
            key={card.id}
            size="sm"
            onClick={() => navigate(card.link)}
            className="group relative hover:border-foreground/20 transition-colors cursor-pointer rounded-md flex flex-col justify-between p-4"
          >
            {/* Top Row: Icon + Label + Quick Action Menu */}
            <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                  <IconComponent className="size-3.5 stroke-[2]" />
                </div>
                <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                  {card.title}
                </CardDescription>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                      title="Options"
                    >
                      <MoreHorizontal className="size-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DropdownMenuItem
                      onClick={() => navigate(card.link)}
                      className="gap-2 text-xs cursor-pointer"
                    >
                      <ExternalLink className="size-3 text-muted-foreground" />
                      <span>View details</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            {/* Middle & Bottom Rows: Large Value and Contextual Subtitle + Info Popover on bottom right */}
            <CardContent className="p-0 space-y-1">
              {isDataLoading ? (
                <Skeleton className="h-8 w-20 rounded" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                  {formatCount(card.count)}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <p className="text-xs text-muted-foreground truncate leading-tight min-w-0">
                  {card.subtitle}
                </p>
                {card.info && (
                  <div className="ml-auto shrink-0">
                    <KpiInfoPopover info={card.info} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default DashboardKpiCards;

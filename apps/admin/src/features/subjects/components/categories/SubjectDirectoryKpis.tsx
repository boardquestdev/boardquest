import { useNavigate } from "react-router-dom";
import { BookOpen, Layers, FileQuestion, GraduationCap, MoreHorizontal, ExternalLink } from "lucide-react";
import {
  Card,
  CardHeader,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useDashboardQuestionStats } from "@/features/dashboard/api/useDashboardQuestions";
import type { Category } from "../../api/useCategories";

interface SubjectDirectoryKpisProps {
  subjects: Category[];
  totalSubjects: number;
  isLoading: boolean;
}

export function SubjectDirectoryKpis({
  subjects,
  totalSubjects,
  isLoading,
}: SubjectDirectoryKpisProps) {
  const navigate = useNavigate();
  const { isTeacher, handledCategoryIds, currentUser } = useRoleFlags();

  // For teachers: fetch personal authoring metrics
  const { data: statsData, isLoading: isStatsLoading } = useDashboardQuestionStats(
    isTeacher ? currentUser?.id : undefined,
  );

  const stats = (statsData as any)?.stats ?? statsData;
  const teacherQuestionsCount = Number(stats?.teacherAuthoredCount ?? 0);
  const teacherModulesCount = Number(stats?.teacherAuthoredModulesCount ?? 0);
  const teacherAssignedSubjectsCount =
    handledCategoryIds.length > 0 ? handledCategoryIds.length : subjects.length;

  // Aggregate modules count across subjects (for admin / staff)
  const totalModulesCount = subjects.reduce((sum, s) => {
    const count =
      typeof s.modulesCount === "number"
        ? s.modulesCount
        : Array.isArray(s.modules)
          ? s.modules.length
          : 0;
    return sum + count;
  }, 0);

  // Aggregate questions count across subjects (for admin / staff)
  const totalQuestionsCount = subjects.reduce((sum, s) => {
    const count =
      typeof s.questionCount === "number"
        ? s.questionCount
        : Array.isArray(s.questions)
          ? s.questions.length
          : 0;
    return sum + count;
  }, 0);

  // Count subjects with assigned faculty leads or handlers (for admin / staff)
  const assignedSubjectsCount = subjects.filter(
    (s) =>
      Boolean(
        s.authorId ||
          s.author?.name ||
          (s.handlers && s.handlers.length > 0) ||
          (s.handlerIds && s.handlerIds.length > 0),
      ),
  ).length;

  const formatCount = (count: number) => {
    if (count >= 0 && count < 10) {
      return `0${count}`;
    }
    return count.toLocaleString();
  };

  const adminKpis = [
    {
      id: "total",
      title: "Curriculum Subjects",
      value: totalSubjects > 0 ? totalSubjects : subjects.length,
      subtitle: "Academic subjects in curriculum",
      icon: BookOpen,
      link: "/subject-management",
    },
    {
      id: "modules",
      title: "Learning Modules",
      value: totalModulesCount,
      subtitle: "Configured study units",
      icon: Layers,
      link: "/subject-management",
    },
    {
      id: "questions",
      title: "Question Bank",
      value: totalQuestionsCount,
      subtitle: "In question repository",
      icon: FileQuestion,
      link: "/question-bank",
    },
    {
      id: "coverage",
      title: "Assigned Faculty",
      value: assignedSubjectsCount,
      subtitle: "Subjects with active leads",
      icon: GraduationCap,
      link: "/user-management",
    },
  ];

  const teacherKpis = [
    {
      id: "assigned-subjects",
      title: "Assigned Subjects",
      value: teacherAssignedSubjectsCount,
      subtitle: "Subjects assigned to you",
      icon: BookOpen,
      link: "/subject-management",
    },
    {
      id: "authored-modules",
      title: "Learning Modules",
      value: teacherModulesCount,
      subtitle: "Study units you authored",
      icon: Layers,
      link: "/subject-management",
    },
    {
      id: "authored-questions",
      title: "Question Bank",
      value: teacherQuestionsCount,
      subtitle: "Questions you added",
      icon: FileQuestion,
      link: "/question-bank",
    },
  ];

  const kpis = isTeacher ? teacherKpis : adminKpis;
  const isCardLoading = isLoading || (isTeacher && isStatsLoading);

  return (
    <div
      className={
        isTeacher
          ? "grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 font-sans"
          : "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 font-sans"
      }
    >
      {kpis.map((card) => {
        const IconComponent = card.icon;

        return (
          <Card
            key={card.id}
            size="sm"
            onClick={() => card.link && navigate(card.link)}
            className="group relative hover:border-foreground/20 transition-colors cursor-pointer flex flex-col justify-between p-4"
          >
            {/* Top Row: Icon + Label + Quick Action Menu */}
            <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                  <IconComponent className="size-3.5 stroke-[2]" aria-hidden="true" />
                </div>
                <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                  {card.title}
                </CardDescription>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                    aria-label={`Options for ${card.title}`}
                  >
                    <MoreHorizontal className="size-3.5" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenuItem
                    onClick={() => card.link && navigate(card.link)}
                    className="gap-2 text-xs cursor-pointer"
                  >
                    <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                    <span>View details</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>

            {/* Middle & Bottom Rows: Large Value and Contextual Subtitle */}
            <CardContent className="p-0 space-y-1">
              {isCardLoading ? (
                <Skeleton className="h-8 w-20 rounded" />
              ) : (
                <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                  {formatCount(card.value)}
                </div>
              )}
              <p className="text-xs text-muted-foreground truncate leading-tight">
                {card.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default SubjectDirectoryKpis;

import React from "react";
import { BookOpen, Layers, FileQuestion, GraduationCap } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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
  // Aggregate modules count across subjects
  const totalModulesCount = subjects.reduce((sum, s) => {
    const count =
      typeof s.modulesCount === "number"
        ? s.modulesCount
        : Array.isArray(s.modules)
          ? s.modules.length
          : 0;
    return sum + count;
  }, 0);

  // Aggregate questions count across subjects
  const totalQuestionsCount = subjects.reduce((sum, s) => {
    const count =
      typeof s.questionCount === "number"
        ? s.questionCount
        : Array.isArray(s.questions)
          ? s.questions.length
          : 0;
    return sum + count;
  }, 0);

  // Count subjects with assigned faculty leads or handlers
  const assignedSubjectsCount = subjects.filter(
    (s) => Boolean(s.authorId || s.author?.name || (s.handlers && s.handlers.length > 0) || (s.handlerIds && s.handlerIds.length > 0))
  ).length;

  const kpis = [
    {
      id: "total",
      title: "Curriculum Subjects",
      value: totalSubjects > 0 ? totalSubjects : subjects.length,
      subtitle: "Academic subjects in curriculum",
      icon: BookOpen,
    },
    {
      id: "modules",
      title: "Learning Modules",
      value: totalModulesCount,
      subtitle: "Configured study units",
      icon: Layers,
    },
    {
      id: "questions",
      title: "Question Bank",
      value: totalQuestionsCount,
      subtitle: "Questions encoded in bank",
      icon: FileQuestion,
    },
    {
      id: "coverage",
      title: "Assigned Faculty",
      value: assignedSubjectsCount,
      subtitle: "Subjects with active leads",
      icon: GraduationCap,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 w-full">
      {kpis.map((kpi) => {
        const IconComponent = kpi.icon;
        return (
          <Card
            key={kpi.id}
            size="sm"
            className="bg-card border border-border transition-colors hover:border-border/80"
          >
            <CardHeader className="flex items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground tracking-normal uppercase">
                {kpi.title}
              </CardTitle>
              <IconComponent className="size-4 text-muted-foreground stroke-[2]" aria-hidden="true" />
            </CardHeader>
            <CardContent className="pt-1">
              {isLoading ? (
                <Skeleton className="h-8 w-16 rounded" />
              ) : (
                <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums font-mono">
                  {kpi.value.toLocaleString()}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {kpi.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default SubjectDirectoryKpis;

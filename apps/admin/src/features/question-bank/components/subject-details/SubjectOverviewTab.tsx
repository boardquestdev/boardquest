import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/reui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Calendar,
  Clock,
  HelpCircle,
  Layers,
  ShieldCheck,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { AssignFacultyModal } from "./AssignFacultyModal";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useTopics } from "../../api/useTopics";

interface SubjectOverviewTabProps {
  category: any;
  totalQuestions: number;
  modulesCount: number;
  topicsCount?: number;
  formatDate: (dateString?: string) => string;
  onNavigateQuestionsTab?: () => void;
  onNavigateQuestionBank?: () => void;
  onNavigateTopics?: () => void;
  onNavigateModulesTab: () => void;
}

export default function SubjectOverviewTab({
  category,
  totalQuestions,
  modulesCount,
  topicsCount,
  formatDate,
  onNavigateQuestionsTab,
  onNavigateQuestionBank,
  onNavigateTopics,
  onNavigateModulesTab,
}: SubjectOverviewTabProps) {
  const navigate = useNavigate();
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const { isStaff: canAssignFaculty } = useRoleFlags();

  const categoryId = category?.id || category?._id;
  const { data: topics = [] } = useTopics(categoryId);
  const resolvedTopicsCount =
    typeof topicsCount === "number" ? topicsCount : topics.length;

  const handleNavigateTopics = () => {
    if (onNavigateTopics) {
      onNavigateTopics();
    } else if (categoryId) {
      navigate(`/subject-management/${categoryId}/topics`);
    }
  };

  const handleNavigateQuestions = () => {
    if (onNavigateQuestionsTab) {
      onNavigateQuestionsTab();
    } else if (onNavigateQuestionBank) {
      onNavigateQuestionBank();
    } else {
      navigate("/question-bank");
    }
  };

  const handlersList =
    Array.isArray(category?.handlers) && category.handlers.length > 0
      ? category.handlers.filter(
          (h: any) => String(h.role || "").toUpperCase() === "TEACHER"
        )
      : [];

  const handlersCount =
    handlersList.length > 0
      ? handlersList.length
      : Array.isArray(category?.handlerIds)
      ? category.handlerIds.length
      : 0;

  const currentHandlerIds =
    handlersList.length > 0
      ? handlersList.map((h: any) => h.id || h._id)
      : Array.isArray(category?.handlerIds)
      ? category.handlerIds
      : [];

  const kpis = [
    {
      id: "questions",
      title: "Evaluation Questions",
      value: totalQuestions,
      actionLabel: "View Questions",
      onAction: handleNavigateQuestions,
      icon: HelpCircle,
      iconColor: "text-primary",
    },
    {
      id: "topics",
      title: "Subject Topics",
      value: resolvedTopicsCount,
      actionLabel: "Manage Topics",
      onAction: handleNavigateTopics,
      icon: Bookmark,
      iconColor: "text-emerald-500",
    },
    {
      id: "modules",
      title: "Learning Modules",
      value: modulesCount,
      actionLabel: "Curriculum Modules",
      onAction: onNavigateModulesTab,
      icon: Layers,
      iconColor: "text-blue-500",
    },
    {
      id: "handlers",
      title: "Assigned Teachers",
      value: handlersCount,
      subtitle: "Active course instructors",
      icon: Users,
      iconColor: "text-purple-500",
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full font-sans">
      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {kpis.map((kpi) => {
          const IconComponent = kpi.icon;
          return (
            <Card
              key={kpi.id}
              size="sm"
              className="bg-card border border-border transition-colors hover:border-border/80 flex flex-col justify-between"
            >
              <CardHeader className="flex items-center justify-between pb-1">
                <CardTitle className="text-xs font-medium text-muted-foreground tracking-normal uppercase">
                  {kpi.title}
                </CardTitle>
                <IconComponent
                  className={`size-4 stroke-[2] ${kpi.iconColor}`}
                  aria-hidden="true"
                />
              </CardHeader>
              <CardContent className="pt-1 flex flex-col justify-between gap-1">
                <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums font-mono">
                  {kpi.value.toLocaleString()}
                </div>
                {kpi.onAction ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={kpi.onAction}
                    className="h-auto p-0 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline hover:bg-transparent cursor-pointer justify-start"
                  >
                    <span>{kpi.actionLabel}</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Button>
                ) : (
                  <p className="text-xs text-muted-foreground truncate">
                    {kpi.subtitle}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 2-Column Section for Audit Trail & Handlers */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 w-full">
        {/* Subject Audit & Info Card (2 cols) */}
        <Card className="lg:col-span-2 bg-card border border-border shadow-2xs flex flex-col justify-between">
          <CardHeader className="flex items-center justify-between border-b border-border pb-3">
            <CardTitle className="text-xs font-bold text-foreground tracking-tight flex items-center gap-1.5">
              <BookOpen className="size-3.5 text-primary" aria-hidden="true" />
              <span>Subject Audit Trail</span>
            </CardTitle>
            <Badge variant="secondary" size="xs">
              Managed
            </Badge>
          </CardHeader>

          <CardContent className="pt-3 flex flex-col gap-2.5">
            <div className="p-2.5 bg-muted/30 border border-border rounded-lg flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-1.5">
                <User className="size-3.5 text-primary" aria-hidden="true" />
                <span>Created By</span>
              </span>
              <div className="flex items-center gap-1.5 min-w-0">
                <Avatar className="size-5 border border-border bg-primary/10 text-primary">
                  <AvatarFallback className="text-[9px] font-bold">
                    {(category?.author?.name?.[0] || "S").toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="font-semibold text-foreground text-xs truncate max-w-[150px]">
                  {category?.author?.name || "Super Admin"}
                </span>
              </div>
            </div>

            <div className="p-2.5 bg-muted/30 border border-border rounded-lg flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-1.5">
                <Calendar className="size-3.5 text-primary" aria-hidden="true" />
                <span>Created Date</span>
              </span>
              <span className="font-semibold text-foreground text-xs">
                {formatDate(category?.createdAt)}
              </span>
            </div>

            <div className="p-2.5 bg-muted/30 border border-border rounded-lg flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-1.5">
                <Clock className="size-3.5 text-primary" aria-hidden="true" />
                <span>Last Modified</span>
              </span>
              <span className="font-semibold text-foreground text-xs">
                {formatDate(category?.updatedAt)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Assigned Faculty Handlers Card (3 cols) */}
        <Card className="lg:col-span-3 bg-card border border-border shadow-2xs flex flex-col justify-between">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-3 gap-2">
            <div>
              <CardTitle className="text-xs font-bold text-foreground tracking-tight flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                <span>Assigned Teacher Handlers</span>
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Deans and Team Leads automatically oversee and handle all subjects.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" size="xs">
                {handlersCount} Teacher(s)
              </Badge>
              {canAssignFaculty && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setIsAssignModalOpen(true)}
                  className="h-7 text-xs font-medium gap-1 px-2.5 cursor-pointer"
                >
                  <UserPlus className="size-3.5" aria-hidden="true" />
                  <span>Assign Teachers</span>
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="pt-3">
            {handlersList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {handlersList.map((handler: any) => {
                  const initials = handler.name
                    ? handler.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()
                    : "TE";
                  return (
                    <div
                      key={handler.id || handler._id}
                      className="p-2.5 bg-muted/30 border border-border rounded-lg flex items-center justify-between gap-2 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar className="size-7 border border-border bg-primary/10 text-primary">
                          <AvatarFallback className="text-[10px] font-bold">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {handler.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {handler.email || "Teacher"}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        size="xs"
                        className="shrink-0 text-[10px]"
                      >
                        {handler.role || "TEACHER"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 px-4 text-center border border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1.5 bg-muted/10">
                <Users className="size-6 text-muted-foreground/50 stroke-[1.5]" aria-hidden="true" />
                <p className="text-xs font-semibold text-foreground">
                  No Teachers Assigned
                </p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  No specific teachers are explicitly assigned to this subject yet.
                  Deans and Team Leads automatically oversee all subjects.
                </p>
                {canAssignFaculty && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setIsAssignModalOpen(true)}
                    className="mt-2 text-xs font-medium gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="size-3.5" aria-hidden="true" />
                    <span>Assign Teachers to Subject</span>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assign Faculty Modal */}
      <AssignFacultyModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        categoryId={category?.id || category?._id || ""}
        categoryName={category?.name || "Subject Category"}
        currentHandlerIds={currentHandlerIds}
      />
    </div>
  );
}

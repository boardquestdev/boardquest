import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/reui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  BookOpen,
  Bookmark,
  Calendar,
  Clock,
  ExternalLink,
  HelpCircle,
  Layers,
  MoreHorizontal,
  ShieldCheck,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { AssignFacultyModal } from "./AssignFacultyModal";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useTopics } from "../../api/useTopics";

export interface SubjectOverviewTabProps {
  category: any;
  totalQuestions: number;
  modulesCount: number;
  topicsCount?: number;
  formatDate: (dateString?: string) => string;
  showAuditAndHandlers?: boolean;
  onToggleAuditAndHandlers?: (show: boolean) => void;
  onNavigateQuestionsTab?: () => void;
  onNavigateQuestionBank?: () => void;
  onNavigateTopics?: () => void;
  onNavigateModulesTab: () => void;
  isLoading?: boolean;
}

export default function SubjectOverviewTab({
  category,
  totalQuestions,
  modulesCount,
  topicsCount,
  formatDate,
  showAuditAndHandlers = false,
  onToggleAuditAndHandlers,
  onNavigateQuestionsTab,
  onNavigateQuestionBank,
  onNavigateTopics,
  onNavigateModulesTab,
  isLoading = false,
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
      const el = document.getElementById("subject-questions-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/question-bank");
      }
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

  const formatCount = (count: number) => {
    if (count >= 0 && count < 10) {
      return `0${count}`;
    }
    return count.toLocaleString();
  };

  const kpis = [
    {
      id: "questions",
      title: "Evaluation Questions",
      value: totalQuestions,
      subtitle: "In question repository",
      actionLabel: "View questions",
      onAction: handleNavigateQuestions,
      icon: HelpCircle,
    },
    {
      id: "topics",
      title: "Subject Topics",
      value: resolvedTopicsCount,
      subtitle: "Curricular topic units",
      actionLabel: "Manage topics",
      onAction: handleNavigateTopics,
      icon: Bookmark,
    },
    {
      id: "modules",
      title: "Learning Modules",
      value: modulesCount,
      subtitle: "Configured study units",
      actionLabel: "Curriculum modules",
      onAction: onNavigateModulesTab,
      icon: Layers,
    },
    {
      id: "handlers",
      title: "Assigned Teachers",
      value: handlersCount,
      subtitle: "Active course instructors",
      actionLabel: canAssignFaculty ? "Assign faculty" : "View instructors",
      onAction: () => {
        onToggleAuditAndHandlers?.(true);
        if (canAssignFaculty) setIsAssignModalOpen(true);
      },
      icon: Users,
    },
  ];

  return (
    <div className="w-full font-sans">
      {/* Key Metric Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
          {kpis.map((kpi) => {
            const IconComponent = kpi.icon;
            return (
              <Card
                key={kpi.id}
                size="sm"
                onClick={kpi.onAction}
                className="group relative hover:border-foreground/20 transition-colors cursor-pointer flex flex-col justify-between p-4 rounded-md"
              >
                {/* Top Row: Icon + Label + Quick Action Menu */}
                <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                      <IconComponent className="size-3.5 stroke-[2]" aria-hidden="true" />
                    </div>
                    <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                      {kpi.title}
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
                        aria-label={`Options for ${kpi.title}`}
                      >
                        <MoreHorizontal className="size-3.5" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <DropdownMenuItem
                        onClick={kpi.onAction}
                        className="gap-2 text-xs cursor-pointer"
                      >
                        <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                        <span>{kpi.actionLabel}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>

                {/* Middle & Bottom Rows: Large Value and Contextual Subtitle */}
                <CardContent className="p-0 space-y-1">
                  <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                    {formatCount(kpi.value)}
                  </div>
                  <p className="text-xs text-muted-foreground truncate leading-tight">
                    {kpi.subtitle}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Subject Audit Trail & Handlers Slide-Over Sheet */}
      <Sheet open={showAuditAndHandlers} onOpenChange={onToggleAuditAndHandlers}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md md:max-w-lg p-0 flex flex-col gap-0 font-sans bg-background"
        >
          {/* Sheet Header */}
          <SheetHeader className="px-5 py-4 border-b border-border bg-card flex flex-col gap-1 text-left shrink-0">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="size-4 stroke-[2]" aria-hidden="true" />
              </div>
              <SheetTitle className="text-sm font-bold text-foreground tracking-tight">
                Subject Audit & Handlers
              </SheetTitle>
            </div>
            <SheetDescription className="text-xs text-muted-foreground">
              Audit timeline and assigned faculty oversight for{" "}
              <span className="font-semibold text-foreground">
                {category?.name || "this subject"}
              </span>.
            </SheetDescription>
          </SheetHeader>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
            {/* Subject Audit & Info Card */}
            <Card className="rounded-md bg-card border border-border shadow-2xs flex flex-col gap-0 p-0 overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border py-3 px-4">
                <CardTitle className="text-xs font-bold text-foreground tracking-tight flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Subject Audit Trail</span>
                </CardTitle>
                <Badge variant="secondary" size="xs">
                  Managed
                </Badge>
              </CardHeader>

              <CardContent className="p-3.5 flex flex-col gap-2.5">
                <div className="p-2.5 bg-muted/30 border border-border rounded-md flex items-center justify-between gap-2">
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

                <div className="p-2.5 bg-muted/30 border border-border rounded-md flex items-center justify-between gap-2">
                  <span className="text-muted-foreground font-medium text-xs flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-primary" aria-hidden="true" />
                    <span>Created Date</span>
                  </span>
                  <span className="font-semibold text-foreground text-xs">
                    {formatDate(category?.createdAt)}
                  </span>
                </div>

                <div className="p-2.5 bg-muted/30 border border-border rounded-md flex items-center justify-between gap-2">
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

            {/* Assigned Faculty Handlers Card */}
            <Card className="rounded-md bg-card border border-border shadow-2xs flex flex-col gap-0 p-0 overflow-hidden">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border py-3 px-4 gap-2">
                <div>
                  <CardTitle className="text-xs font-bold text-foreground tracking-tight flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                    <span>Assigned Teacher Handlers</span>
                  </CardTitle>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Deans and Team Leads automatically oversee all subjects.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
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

              <CardContent className="p-3.5">
                {handlersList.length > 0 ? (
                  <div className="flex flex-col gap-2">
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
                          className="p-2.5 bg-muted/30 border border-border rounded-md flex items-center justify-between gap-2 hover:bg-muted/50 transition-colors"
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
                  <div className="py-6 px-4 text-center border border-dashed border-border rounded-md flex flex-col items-center justify-center gap-1.5 bg-muted/10">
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
        </SheetContent>
      </Sheet>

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

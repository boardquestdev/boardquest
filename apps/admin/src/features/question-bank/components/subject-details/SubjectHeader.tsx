import React from "react";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  FileQuestion,
  Layers,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import { getCategoryIcon } from "@/features/question-bank/components/IconPicker";

function SubjectCategoryIcon({
  icon,
  name,
  size = 20,
  className = "",
}: {
  icon?: string | null;
  name?: string;
  size?: number;
  className?: string;
}) {
  const IconComp = getCategoryIcon(icon, name);
  return React.createElement(IconComp, { size, className });
}

export type SubjectDetailTab = "questions" | "modules" | "topics" | "overview";

interface SubjectHeaderProps {
  category: any;
  categoryId?: string;
  isCategoryLoading: boolean;
  canManage: boolean;
  activeTab: SubjectDetailTab;
  totalQuestions?: number;
  modulesCount: number;
  topicsCount?: number;
  showAuditAndHandlers?: boolean;
  handlersCount?: number;
  onToggleAuditAndHandlers?: (pressed: boolean) => void;
  onTabChange: (tab: SubjectDetailTab) => void;
  onOpenEditSubject: () => void;
  onBackNav: () => void;
}

export default function SubjectHeader({
  category,
  categoryId: _categoryId,
  isCategoryLoading,
  canManage,
  activeTab,
  totalQuestions = 0,
  modulesCount,
  topicsCount = 0,
  showAuditAndHandlers = false,
  handlersCount = 0,
  onToggleAuditAndHandlers,
  onTabChange,
  onOpenEditSubject,
  onBackNav,
}: SubjectHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sticky top-0 bg-background/95 backdrop-blur-md pb-0 pt-1 -mt-1 z-10 font-sans">
      {/* Back Navigation Bar */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBackNav}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer group h-auto p-0 hover:bg-transparent"
        >
          <ArrowLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform" aria-hidden="true" />
          <span>Back</span>
        </Button>
      </div>

      {/* Subject Identity Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-10 rounded-md bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <SubjectCategoryIcon
              icon={category?.icon}
              name={category?.name}
              size={20}
              className="stroke-[2.2]"
            />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight truncate">
                {isCategoryLoading ? (
                  <Skeleton className="h-6 w-48" />
                ) : (
                  category?.name || "Subject Details"
                )}
              </h1>
              <Badge
                variant="success-light"
                radius="full"
                className="gap-1 shrink-0 font-semibold"
              >
                <CheckCircle2 className="size-3" aria-hidden="true" />
                <span>Active</span>
              </Badge>
            </div>
            {category?.description && (
              <p className="text-xs text-muted-foreground font-normal line-clamp-1 max-w-xl">
                {category.description}
              </p>
            )}
          </div>
        </div>

        {/* Action Controls: Toggle for Audit & Handlers + Edit Subject Button */}
        <div className="flex items-center gap-2">
          {onToggleAuditAndHandlers && (
            <Toggle
              variant="outline"
              size="sm"
              pressed={showAuditAndHandlers}
              onPressedChange={onToggleAuditAndHandlers}
              disabled={isCategoryLoading}
              aria-label="Toggle Subject Audit and Assigned Handlers"
              className="gap-1.5 cursor-pointer font-medium text-xs data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              <span>Audit & Handlers</span>
              {typeof handlersCount === "number" && handlersCount > 0 && (
                <Badge
                  variant="secondary"
                  radius="full"
                  className="h-4 px-1.5 text-[10px] tabular-nums"
                >
                  {handlersCount}
                </Badge>
              )}
            </Toggle>
          )}

          {canManage && category && (
            <Button
              type="button"
              onClick={onOpenEditSubject}
              variant="outline"
              size="sm"
              className="gap-1.5 cursor-pointer font-medium text-xs"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span>Edit Subject</span>
            </Button>
          )}
        </div>
      </div>

      {/* ReUI c-tabs-2 Line Navigation Tabs Bar */}
      <Tabs
        value={activeTab === "overview" ? "questions" : activeTab}
        onValueChange={(val) => onTabChange(val as SubjectDetailTab)}
        className="w-full"
      >
        <div className="overflow-x-auto scrollbar-none pb-0.5">
          <TabsList variant="line" className="h-9">
            <TabsTrigger
              value="questions"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <FileQuestion className="size-3.5 stroke-[2]" aria-hidden="true" />
              <span>Questions</span>
              {typeof totalQuestions === "number" && totalQuestions > 0 && (
                <Badge
                  variant="secondary"
                  radius="full"
                  className="h-4.5 px-1.5 text-[10px] font-semibold tabular-nums"
                >
                  {totalQuestions}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="modules"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Layers className="size-3.5 stroke-[2]" aria-hidden="true" />
              <span>Learning Modules</span>
              {typeof modulesCount === "number" && modulesCount > 0 && (
                <Badge
                  variant="secondary"
                  radius="full"
                  className="h-4.5 px-1.5 text-[10px] font-semibold tabular-nums"
                >
                  {modulesCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="topics"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Bookmark className="size-3.5 stroke-[2]" aria-hidden="true" />
              <span>Topics</span>
              {typeof topicsCount === "number" && topicsCount > 0 && (
                <Badge
                  variant="secondary"
                  radius="full"
                  className="h-4.5 px-1.5 text-[10px] font-semibold tabular-nums"
                >
                  {topicsCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>
      </Tabs>
    </div>
  );
}

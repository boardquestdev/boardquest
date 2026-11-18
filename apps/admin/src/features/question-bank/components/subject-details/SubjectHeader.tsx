import React from "react";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  CheckCircle2,
  FileQuestion,
  Layers,
  Pencil,
} from "lucide-react";
import { getCategoryIcon } from "@/features/question-bank/components/IconPicker";
import { StandardNavTabs } from "@/components/custom/tabs";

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

export type SubjectDetailTab = "overview" | "questions" | "modules" | "topics";

interface SubjectHeaderProps {
  category: any;
  categoryId?: string;
  isCategoryLoading: boolean;
  canManage: boolean;
  activeTab: SubjectDetailTab;
  totalQuestions?: number;
  modulesCount: number;
  topicsCount?: number;
  onTabChange: (tab: SubjectDetailTab) => void;
  onOpenEditSubject: () => void;
  onBackNav: () => void;
}

export default function SubjectHeader({
  category,
  categoryId,
  isCategoryLoading,
  canManage,
  activeTab,
  totalQuestions = 0,
  modulesCount,
  topicsCount = 0,
  onTabChange,
  onOpenEditSubject,
  onBackNav,
}: SubjectHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sticky top-0 bg-background/95 backdrop-blur-md pb-0 pt-1 -mt-1 z-10 font-sans border-b border-border">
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
          <div className="size-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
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
                className="text-xs font-semibold px-2 py-0.5 gap-1 shrink-0"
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

        {canManage && category && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={onOpenEditSubject}
              variant="outline"
              size="sm"
              className="gap-1.5 cursor-pointer font-medium text-xs h-8"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span>Edit Subject</span>
            </Button>
          </div>
        )}
      </div>

      {/* Standard Horizontal Underline Navigation Tabs Bar */}
      <StandardNavTabs
        tabs={[
          {
            id: "overview",
            label: "Overview",
            icon: BookOpen,
          },
          {
            id: "questions",
            label: "Questions",
            icon: FileQuestion,
            badgeCount: totalQuestions,
          },
          {
            id: "modules",
            label: "Learning Modules",
            icon: Layers,
            badgeCount: modulesCount,
          },
          {
            id: "topics",
            label: "Topics",
            icon: Bookmark,
            badgeCount: topicsCount,
          },
        ]}
        activeTab={activeTab}
        onTabChange={onTabChange}
        showScrollButtons="auto"
      />
    </div>
  );
}

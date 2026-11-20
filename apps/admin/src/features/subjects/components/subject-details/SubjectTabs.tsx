import React from "react";
import { Badge } from "@/components/reui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bookmark, FileQuestion, Layers } from "lucide-react";

export type SubjectDetailTab = "questions" | "modules" | "topics" | "overview";

export interface SubjectTabsProps {
  activeTab: SubjectDetailTab;
  totalQuestions?: number;
  modulesCount: number;
  topicsCount?: number;
  onTabChange: (tab: SubjectDetailTab) => void;
  className?: string;
}

export function SubjectTabs({
  activeTab,
  totalQuestions = 0,
  modulesCount,
  topicsCount = 0,
  onTabChange,
  className = "",
}: SubjectTabsProps) {
  return (
    <Tabs
      value={activeTab === "overview" ? "questions" : activeTab}
      onValueChange={(val) => onTabChange(val as SubjectDetailTab)}
      className={`w-full ${className}`}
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
  );
}

export default SubjectTabs;

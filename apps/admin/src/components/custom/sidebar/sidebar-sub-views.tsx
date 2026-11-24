import * as LucideIcons from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarContent } from "@/components/ui/sidebar";
import { CalendarSidebar } from "@/features/review-center/components/calendar";
import { SystemSettingsSidebar } from "@/features/system-settings";
import { StudentExportSidebar } from "@/features/students";
import { QuestionExportSidebar } from "@/features/question-bank";
import { ReviewCenterExportSidebar } from "@/features/review-center";

export interface CalendarSubViewProps {
  canManage: boolean;
  onBack: () => void;
  onOpen: () => void;
}

export function CalendarSubView({
  canManage,
  onBack,
  onOpen,
}: CalendarSubViewProps) {
  return (
    <>
      <SidebarContent className="px-2.5 py-2 overflow-y-auto group-data-[collapsible=icon]:hidden">
        <CalendarSidebar onBack={onBack} canManage={canManage} />
      </SidebarContent>
      <div className="hidden group-data-[collapsible=icon]:flex flex-col items-center py-3 gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          onClick={onOpen}
          className="rounded-md bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
          title="Academic Calendar"
        >
          <LucideIcons.Calendar className="size-4" />
        </Button>
      </div>
    </>
  );
}

export interface SystemSettingsSubViewProps {
  onBack: () => void;
  onOpen: () => void;
}

export function SystemSettingsSubView({
  onBack,
  onOpen,
}: SystemSettingsSubViewProps) {
  return (
    <>
      <SidebarContent className="px-2.5 py-2 overflow-y-auto group-data-[collapsible=icon]:hidden">
        <SystemSettingsSidebar onBack={onBack} />
      </SidebarContent>
      <div className="hidden group-data-[collapsible=icon]:flex flex-col items-center py-3 gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          onClick={onOpen}
          className="rounded-md bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
          title="System Settings"
        >
          <LucideIcons.Sliders className="size-4" />
        </Button>
      </div>
    </>
  );
}

export interface StudentExportSubViewProps {
  onBack: () => void;
  onOpen?: () => void;
}

export function StudentExportSubView({
  onBack,
  onOpen,
}: StudentExportSubViewProps) {
  return (
    <>
      <SidebarContent className="p-0 overflow-hidden flex flex-col h-full group-data-[collapsible=icon]:hidden">
        <StudentExportSidebar onBack={onBack} />
      </SidebarContent>
      <div className="hidden group-data-[collapsible=icon]:flex flex-col items-center py-3 gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          onClick={onOpen}
          className="rounded-md bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
          title="Export Roster Filters"
        >
          <LucideIcons.FileDown className="size-4" />
        </Button>
      </div>
    </>
  );
}

export interface QuestionExportSubViewProps {
  onBack: () => void;
  onOpen?: () => void;
}

export function QuestionExportSubView({
  onBack,
  onOpen,
}: QuestionExportSubViewProps) {
  return (
    <>
      <SidebarContent className="p-0 overflow-hidden flex flex-col h-full group-data-[collapsible=icon]:hidden">
        <QuestionExportSidebar onBack={onBack} />
      </SidebarContent>
      <div className="hidden group-data-[collapsible=icon]:flex flex-col items-center py-3 gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          onClick={onOpen}
          className="rounded-md bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
          title="Question Export Filters"
        >
          <LucideIcons.FileQuestion className="size-4" />
        </Button>
      </div>
    </>
  );
}

export interface ReviewCenterExportSubViewProps {
  onBack: () => void;
  onOpen?: () => void;
}

export function ReviewCenterExportSubView({
  onBack,
  onOpen,
}: ReviewCenterExportSubViewProps) {
  return (
    <>
      <SidebarContent className="p-0 overflow-hidden flex flex-col h-full group-data-[collapsible=icon]:hidden">
        <ReviewCenterExportSidebar onBack={onBack} />
      </SidebarContent>
      <div className="hidden group-data-[collapsible=icon]:flex flex-col items-center py-3 gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          onClick={onOpen}
          className="rounded-md bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
          title="Review Center Export Filters"
        >
          <LucideIcons.Building2 className="size-4" />
        </Button>
      </div>
    </>
  );
}

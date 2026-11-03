import * as LucideIcons from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarContent } from "@/components/ui/sidebar";
import { CalendarSidebar } from "@/features/review-center/components/calendar";
import { SystemSettingsSidebar } from "@/features/system-settings";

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
          className="rounded-lg bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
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
          className="rounded-lg bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
          title="System Settings"
        >
          <LucideIcons.Sliders className="size-4" />
        </Button>
      </div>
    </>
  );
}


import { useState, useEffect } from "react";
import { Link, type Location } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { NavContentProps } from "@/types/sidebarMenuItems";
import {
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useCalendarStore } from "@/features/review-center/components/calendar";
import { DynamicIcon } from "./dynamic-icon";

export interface SidebarItemProps {
  content: NavContentProps;
  location: Location;
  badge?: number | string;
  badgeTooltip?: string;
}

export function SidebarItem({
  content,
  location,
  badge,
  badgeTooltip,
}: SidebarItemProps) {
  const { isMobile, setOpenMobile } = useSidebar();
  const hasSubItems = !!content.subItems && content.subItems.length > 0;

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const isSubItemActive = (subPath: string) => {
    if (location.pathname + location.search === subPath) return true;
    if (subPath.includes("?")) {
      const [subBase, subQuery] = subPath.split("?");
      if (location.pathname !== subBase) return false;
      const subParams = new URLSearchParams(subQuery);
      const currentParams = new URLSearchParams(location.search);
      let match = true;
      subParams.forEach((val, key) => {
        if (currentParams.get(key) !== val) match = false;
      });
      return match;
    }
    if (location.pathname !== subPath) return false;
    const currentTab = new URLSearchParams(location.search).get("tab");
    return !currentTab || currentTab === "general";
  };

  // Check if any sub-item is currently active (pathname + query search match)
  const isAnySubActive =
    hasSubItems &&
    content.subItems!.some((sub) => isSubItemActive(sub.path));

  const { setShowCalendarSubSidebar } = useCalendarStore();
  const [isOpen, setIsOpen] = useState(isAnySubActive);

  // Sync open state with location changes
  useEffect(() => {
    if (isAnySubActive) {
      setIsOpen(true);
    }
  }, [location.pathname, location.search, isAnySubActive]);

  const itemBadge = badge ?? content.badge;
  const hasBadge =
    itemBadge !== undefined &&
    itemBadge !== null &&
    itemBadge !== 0 &&
    itemBadge !== "0";

  if (!hasSubItems) {
    const isCalendarItem = content.path === "/calendar-management";

    const isActive =
      location.pathname === content.path ||
      (content.path === "/question-bank" &&
        (location.pathname === "/question-bank" ||
          location.pathname === "/question-bank/" ||
          location.pathname === "/question-bank/questions" ||
          location.pathname === "/question-bank/my-questions" ||
          location.pathname === "/question-bank/shared-library" ||
          location.pathname === "/question-bank/bank")) ||
      (content.path === "/question-bank/shared-library" &&
        (location.pathname === "/question-bank" ||
          location.pathname === "/question-bank/"));

    const tooltipText =
      badgeTooltip ||
      (hasBadge && typeof itemBadge === "number"
        ? `${content.title} (${itemBadge} pending)`
        : content.title);

    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={isActive}
          tooltip={tooltipText}
        >
          <Link
            to={content.path}
            onClick={() => {
              handleLinkClick();
              if (isCalendarItem) {
                setShowCalendarSubSidebar(true);
              }
            }}
          >
            <DynamicIcon name={content.icon} />
            <span className="truncate">{content.title}</span>

            {isCalendarItem && (
              <ChevronRight className="ml-auto size-4 text-muted-foreground/60 transition-transform group-hover/menu-button:translate-x-0.5" />
            )}

            {hasBadge && (
              <SidebarMenuBadge className="bg-destructive/10 text-destructive border border-destructive/20 font-semibold text-[10px]">
                {typeof itemBadge === "number" && itemBadge > 999
                  ? "999+"
                  : itemBadge}
              </SidebarMenuBadge>
            )}
          </Link>
        </SidebarMenuButton>

        {hasBadge && (
          <span
            className="hidden group-data-[collapsible=icon]:block absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-sidebar"
            aria-hidden="true"
          />
        )}
      </SidebarMenuItem>
    );
  }

  const isParentActive = location.pathname === content.path || isAnySubActive;

  return (
    <Collapsible
      asChild
      open={isOpen}
      onOpenChange={setIsOpen}
      className="group/collapsible border-0"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            isActive={isParentActive}
            tooltip={content.title}
            className="cursor-pointer"
          >
            <DynamicIcon name={content.icon} />
            <span className="truncate">{content.title}</span>

            {hasBadge && (
              <SidebarMenuBadge className="bg-destructive/10 text-destructive border border-destructive/20 font-semibold text-[10px] mr-1">
                {typeof itemBadge === "number" && itemBadge > 999
                  ? "999+"
                  : itemBadge}
              </SidebarMenuBadge>
            )}

            <ChevronRight className="ml-auto size-4 text-muted-foreground/60 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <SidebarMenuSub>
            {content.subItems!.map((sub, idx) => {
              const isSubActive = isSubItemActive(sub.path);
              return (
                <SidebarMenuSubItem key={idx}>
                  <SidebarMenuSubButton asChild isActive={isSubActive}>
                    <Link to={sub.path} onClick={handleLinkClick}>
                      <span className="truncate">{sub.title}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              );
            })}
          </SidebarMenuSub>
        </CollapsibleContent>

        {hasBadge && (
          <span
            className="hidden group-data-[collapsible=icon]:block absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-sidebar"
            aria-hidden="true"
          />
        )}
      </SidebarMenuItem>
    </Collapsible>
  );
}

export default SidebarItem;


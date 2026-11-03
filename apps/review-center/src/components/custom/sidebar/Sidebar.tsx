import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import * as LucideIcons from "lucide-react";
import { ChevronRight } from "lucide-react";
import {
  reviewCenterNavItem,
} from "@/utils/menu-list/reviewCenterSidebarMenuList";
import type { NavItemProps, NavContentProps } from "@/types/sidebarMenuItems";
import { useReviewCenterAuth } from "@/hooks/useReviewCenterAuth";
import boardQuestLogo from "@/assets/baordquest-no-title.png";
import {
  Sidebar as UISidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { NavUser } from "./nav-user";
import { SidebarSchoolYearDropdown } from "./SidebarSchoolYearDropdown";
import { CalendarSidebar } from "@/features/schedules/components/calendar/CalendarSidebar";
import { useCalendarStore } from "@/features/schedules/components/calendar/calendarStore";
import { useSystemThemeSync } from "@/hooks/useSystemThemeSync";

type LucideIconName = keyof typeof LucideIcons;

function DynamicIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const IconComponent = LucideIcons[name as LucideIconName] as
    | React.ElementType
    | undefined;
  if (!IconComponent) return null;
  return <IconComponent className={className} />;
}

interface SidebarContentProps {
  navItems?: NavItemProps[];
  navItem?: NavItemProps[];
}

function SidebarItem({
  content,
  location,
}: {
  content: NavContentProps;
  location: any;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const hasSubItems = !!content.subItems && content.subItems.length > 0;
  const { setShowCalendarSubSidebar } = useCalendarStore();

  const handleLinkClick = () => {
    if (content.path === "/calendar" || content.path === "/schedules") {
      setShowCalendarSubSidebar(true);
    }
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const isAnySubActive =
    hasSubItems &&
    content.subItems!.some(
      (sub) => location.pathname + location.search === sub.path,
    );

  const [isOpen, setIsOpen] = useState(isAnySubActive);

  useEffect(() => {
    if (isAnySubActive) {
      setIsOpen(true);
    }
  }, [location.pathname, location.search, isAnySubActive]);

  if (!hasSubItems) {
    const isCalendarItem =
      content.path === "/calendar" || content.path === "/schedules";

    const isActive =
      location.pathname === content.path ||
      (content.path !== "/dashboard" &&
        content.path !== "/" &&
        location.pathname.startsWith(content.path));

    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={isActive}
          tooltip={content.title}
        >
          <Link
            to={content.path}
            onClick={handleLinkClick}
          >
            <DynamicIcon name={content.icon} />
            <span className="truncate">{content.title}</span>
            {isCalendarItem && (
              <ChevronRight className="ml-auto size-4 text-muted-foreground/60 transition-transform group-hover/menu-button:translate-x-0.5" />
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  const isParentActive = location.pathname === content.path || isAnySubActive;

  return (
    <Collapsible
      asChild
      open={isOpen}
      onOpenChange={setIsOpen}
      className="group/collapsible"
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
            <ChevronRight className="ml-auto size-4 text-muted-foreground/60 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <SidebarMenuSub>
            {content.subItems!.map((sub, idx) => {
              const isSubActive =
                location.pathname + location.search === sub.path;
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
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function Sidebar({
  navItems = reviewCenterNavItem,
  navItem,
}: SidebarContentProps) {
  const items = navItem || navItems;
  const location = useLocation();
  const { user, logout } = useReviewCenterAuth();
  const { logo, systemName } = useSystemThemeSync();

  const isCalendarRoute =
    location.pathname === "/calendar" ||
    location.pathname === "/schedules" ||
    location.pathname.startsWith("/calendar") ||
    location.pathname.startsWith("/schedules");

  const { showCalendarSubSidebar, setShowCalendarSubSidebar } =
    useCalendarStore();
  const isShowingCalendarSubSidebar = isCalendarRoute && showCalendarSubSidebar;

  const currentLogo = logo || boardQuestLogo;
  const currentTitle = systemName || "BoardQuest";

  return (
    <UISidebar collapsible="icon" className="font-sans">
      {/* ── 1. Brand Header ── */}
      <SidebarHeader className="border-b border-sidebar-border/60 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
            >
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0 ring-1 ring-primary/20">
                  <img
                    src={currentLogo}
                    alt={currentTitle}
                    className="size-5 object-contain"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-bold tracking-tight text-foreground">
                    {currentTitle}
                  </span>
                  <span className="truncate text-xs font-medium text-muted-foreground">
                    Review Center Portal
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* ── School Year Context Switcher (Dropdown with CMS) ── */}
      {!isShowingCalendarSubSidebar && (
        <div className="p-2 border-b border-sidebar-border/60 group-data-[collapsible=icon]:hidden">
          <SidebarSchoolYearDropdown />
        </div>
      )}

      {/* ── 2. Navigation Content / Dynamic Calendar Sub-Sidebar ── */}
      {isShowingCalendarSubSidebar ? (
        <>
          <SidebarContent className="px-2.5 py-2 overflow-y-auto group-data-[collapsible=icon]:hidden">
            <CalendarSidebar
              onBack={() => setShowCalendarSubSidebar(false)}
              canManage={true}
            />
          </SidebarContent>
          <div className="hidden group-data-[collapsible=icon]:flex flex-col items-center py-3 gap-2">
            <button
              type="button"
              onClick={() => setShowCalendarSubSidebar(true)}
              className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 cursor-pointer"
              title="Academic Calendar"
            >
              <LucideIcons.Calendar className="size-4" />
            </button>
          </div>
        </>
      ) : (
        <SidebarContent className="px-2 py-2 gap-2">
          {items
            .filter(
              (item: NavItemProps) => item.content && item.content.length > 0,
            )
            .map((item: NavItemProps, index: number) => (
              <SidebarGroup key={index} className="px-0 py-0">
                <SidebarGroupLabel className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-wider px-2">
                  {item.sideBarCategoryName}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {item.content.map(
                      (content: NavContentProps, contentIndex: number) => (
                        <SidebarItem
                          key={contentIndex}
                          content={content}
                          location={location}
                        />
                      ),
                    )}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
        </SidebarContent>
      )}

      {/* ── 3. Bottom User Profile (NavUser) ── */}
      <SidebarFooter className="border-t border-sidebar-border/60 p-2">
        <NavUser
          user={{
            name: user?.name || "Representative",
            email: user?.email || "rep@reviewcenter.edu.ph",
            avatar: (user as any)?.avatarUrl || undefined,
          }}
          logout={logout}
          accountPath="/settings"
          settingsPath="/settings"
        />
      </SidebarFooter>

      {/* Rail for hover/resizing */}
      <SidebarRail />
    </UISidebar>
  );
}

export default Sidebar;

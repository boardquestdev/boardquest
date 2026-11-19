import React, {
  useState,
  useRef,
  useLayoutEffect,
  useEffect,
  useCallback,
  useId,
} from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type TabTone =
  | "default"
  | "primary"
  | "danger"
  | "warning"
  | "success"
  | "info"
  | "neutral";

export interface NavTabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: LucideIcon | React.ComponentType<{ size?: number; className?: string }> | React.ReactNode;
  badgeCount?: number | string;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline" | "info" | "success" | "warning" | "invert" | "primary-light" | "secondary" | "muted";
  tone?: TabTone;
  disabled?: boolean;
  title?: string;
  className?: string;
  showZero?: boolean;
}

export interface StandardNavTabsProps<T extends string = string> {
  tabs: NavTabItem<T>[];
  activeTab: T;
  onTabChange: (tabId: T) => void;
  /**
   * Visual style variant:
   * - "pills" / "default": (Default) Modern ReUI segmented capsule tabs with muted track and elevated active tab (no underline)
   * - "line" / "underline": ReUI c-tabs-2 line variant tabs with active line indicator
   * - "secondary": Semantic tone pills for filtering / triaging
   */
  variant?: "default" | "pills" | "secondary" | "underline" | "line";
  /**
   * Tab sizing
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * How scroll buttons (< and >) should be displayed:
   * - "auto": (Default) Only show chevron buttons when tabs overflow their container
   * - true: Always display chevron buttons (disabled when scrolled to limits)
   * - false: Never display chevron buttons
   */
  showScrollButtons?: boolean | "auto";
  /**
   * If true, badges with a value of 0 will be displayed.
   * By default (false), badges with 0 or falsy values are hidden.
   * @default false
   */
  showZeroBadges?: boolean;
  /**
   * Custom class for the outermost container
   */
  className?: string;
  /**
   * Custom class for the scrolling tab track
   */
  trackClassName?: string;
  /**
   * Custom class for individual tab buttons
   */
  tabClassName?: string;
  /**
   * Optional right-side content (e.g. export buttons, filters, search, actions)
   */
  rightContent?: React.ReactNode;
  /**
   * Optional accessible label for the tablist
   */
  ariaLabel?: string;
}

// Semantic tone styling for secondary variant
function getSecondaryToneClasses(tone: TabTone = "default", isActive: boolean): string {
  if (isActive) {
    switch (tone) {
      case "danger":
        return "bg-destructive text-destructive-foreground border-destructive shadow-xs font-semibold";
      case "warning":
        return "bg-warning text-warning-foreground border-warning shadow-xs font-semibold";
      case "success":
        return "bg-success text-success-foreground border-success shadow-xs font-semibold";
      case "info":
        return "bg-info text-info-foreground border-info shadow-xs font-semibold";
      case "primary":
        return "bg-primary text-primary-foreground border-primary shadow-xs font-semibold";
      case "neutral":
      case "default":
      default:
        return "bg-foreground text-background border-foreground shadow-xs font-semibold";
    }
  }

  // Inactive states using semantic tokens
  switch (tone) {
    case "danger":
      return "bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/15";
    case "warning":
      return "bg-warning/10 text-warning-foreground border-warning/20 hover:bg-warning/15";
    case "success":
      return "bg-success/10 text-success-foreground border-success/20 hover:bg-success/15";
    case "info":
      return "bg-info/10 text-info border-info/20 hover:bg-info/15";
    case "primary":
      return "bg-primary/10 text-primary border-primary/20 hover:bg-primary/15";
    case "neutral":
      return "bg-muted/60 text-muted-foreground border-border/80 hover:bg-muted hover:text-foreground";
    case "default":
    default:
      return "bg-card text-muted-foreground hover:text-foreground border-border/80 hover:bg-muted/50";
  }
}

function getToneIconColor(tone: TabTone = "default", isActive: boolean): string {
  if (isActive) return "text-current";
  switch (tone) {
    case "danger":
      return "text-destructive";
    case "warning":
      return "text-warning";
    case "success":
      return "text-success";
    case "info":
      return "text-info";
    case "primary":
      return "text-primary";
    case "neutral":
    case "default":
    default:
      return "text-muted-foreground group-hover:text-foreground";
  }
}

function shouldShowBadge(
  badgeCount: number | string | undefined | null,
  showZero = false
): boolean {
  if (badgeCount === undefined || badgeCount === null || badgeCount === "") {
    return false;
  }
  if (showZero) {
    return true;
  }
  if (typeof badgeCount === "number") {
    return badgeCount > 0;
  }
  const parsed = Number(badgeCount);
  if (!isNaN(parsed)) {
    return parsed > 0;
  }
  return Boolean(badgeCount);
}

export function StandardNavTabs<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  variant = "pills",
  size = "md",
  showScrollButtons = "auto",
  showZeroBadges = false,
  className,
  trackClassName,
  tabClassName,
  rightContent,
  ariaLabel = "Navigation Tabs",
}: StandardNavTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tablistId = useId();

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  // Check scroll position and overflow bounds
  const updateScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const overflow = scrollWidth > clientWidth + 2;
    setHasOverflow(overflow);
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  useLayoutEffect(() => {
    updateScrollState();
    const el = containerRef.current;
    if (!el) return;

    const handleResize = () => updateScrollState();
    window.addEventListener("resize", handleResize);

    const resizeObserver = new ResizeObserver(() => updateScrollState());
    resizeObserver.observe(el);

    return () => {
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
    };
  }, [updateScrollState, tabs]);

  // Ensure active tab smoothly scrolls into view when changed
  useEffect(() => {
    const container = containerRef.current;
    const activeEl = tabRefs.current[activeTab];
    if (container && activeEl) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = activeEl.getBoundingClientRect();

      if (tabRect.left < containerRect.left) {
        container.scrollBy({
          left: tabRect.left - containerRect.left - 24,
          behavior: "smooth",
        });
      } else if (tabRect.right > containerRect.right) {
        container.scrollBy({
          left: tabRect.right - containerRect.right + 24,
          behavior: "smooth",
        });
      }
    }
  }, [activeTab]);

  const handleScroll = (direction: "left" | "right") => {
    const el = containerRef.current;
    if (!el) return;
    const scrollAmount = Math.max(200, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const shouldRenderButtons =
    showScrollButtons === true || (showScrollButtons === "auto" && hasOverflow);

  const renderIcon = (
    icon: NavTabItem<T>["icon"],
    isActive: boolean,
    iconSize: number,
    tone?: TabTone
  ) => {
    if (!icon) return null;
    if (React.isValidElement(icon)) {
      return icon;
    }
    const IconComp = icon as React.ComponentType<{ size?: number; className?: string }>;
    const toneColor = getToneIconColor(tone, isActive);

    return (
      <IconComp
        size={iconSize}
        className={cn("shrink-0 transition-colors", toneColor)}
        aria-hidden="true"
      />
    );
  };

  // ReUI standard scale definitions
  const sizeStyles = {
    sm: {
      tab: "px-2.5 sm:px-3 py-1.5 text-xs gap-1.5",
      pillTab: "px-2.5 py-1 text-xs gap-1.5",
      secondaryTab: "h-7 px-2.5 text-xs gap-1.5",
      icon: 14,
      badge: "text-[10px] px-1.5 py-0 font-semibold",
      scrollButton: "size-7",
      chevronIcon: 14,
    },
    md: {
      tab: "px-3 sm:px-4 py-2.5 text-sm gap-2",
      pillTab: "px-3 py-1.5 text-xs gap-2",
      secondaryTab: "h-8 px-3 text-xs gap-2",
      icon: 16,
      badge: "text-xs px-2 py-0.5 font-semibold",
      scrollButton: "size-8",
      chevronIcon: 16,
    },
    lg: {
      tab: "px-4 sm:px-5 py-3 text-sm gap-2.5",
      pillTab: "px-4 py-2 text-sm gap-2.5",
      secondaryTab: "h-9 px-4 text-sm gap-2.5",
      icon: 18,
      badge: "text-xs px-2 py-0.5 font-semibold",
      scrollButton: "size-9",
      chevronIcon: 18,
    },
  }[size];

  // Secondary variant (triage / filter pills matching ReUI semantic tokens)
  if (variant === "secondary") {
    return (
      <TabsPrimitive.Root
        value={activeTab}
        onValueChange={(val) => onTabChange(val as T)}
        className={cn("w-full font-sans", className)}
      >
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full">
          <TabsPrimitive.List
            ref={containerRef}
            aria-label={ariaLabel}
            id={tablistId}
            onScroll={updateScrollState}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2 flex-wrap overflow-x-auto scrollbar-none",
              trackClassName
            )}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const showBadge = shouldShowBadge(
                tab.badgeCount,
                tab.showZero ?? showZeroBadges
              );
              return (
                <TabsPrimitive.Trigger
                  key={tab.id}
                  value={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  disabled={tab.disabled}
                  title={tab.title}
                  className={cn(
                    "group inline-flex items-center justify-center rounded-md border font-medium transition-colors cursor-pointer select-none whitespace-nowrap shrink-0",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    "disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none",
                    sizeStyles.secondaryTab,
                    getSecondaryToneClasses(tab.tone, isActive),
                    tabClassName,
                    tab.className
                  )}
                >
                  {renderIcon(tab.icon, isActive, sizeStyles.icon, tab.tone)}
                  <span>{tab.label}</span>
                  {showBadge && (
                    <Badge
                      variant={tab.badgeVariant ?? (isActive ? "default" : "secondary")}
                      radius="full"
                      className={cn("shrink-0 tabular-nums", sizeStyles.badge)}
                    >
                      {tab.badgeCount}
                    </Badge>
                  )}
                </TabsPrimitive.Trigger>
              );
            })}
          </TabsPrimitive.List>
          {rightContent && <div className="ml-auto flex items-center gap-2">{rightContent}</div>}
        </div>
      </TabsPrimitive.Root>
    );
  }

  // Pill variant rendering (segmented capsule matching ReUI tabs)
  if (variant === "pills" || variant === "default") {
    return (
      <TabsPrimitive.Root
        value={activeTab}
        onValueChange={(val) => onTabChange(val as T)}
        className={cn("w-auto shrink-0 font-sans", className)}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <TabsPrimitive.List
            ref={containerRef}
            aria-label={ariaLabel}
            id={tablistId}
            className={cn(
              "flex items-center p-1 bg-muted rounded-md w-fit overflow-x-auto scrollbar-none gap-1",
              trackClassName
            )}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const showBadge = shouldShowBadge(
                tab.badgeCount,
                tab.showZero ?? showZeroBadges
              );
              return (
                <TabsPrimitive.Trigger
                  key={tab.id}
                  value={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  disabled={tab.disabled}
                  title={tab.title}
                  className={cn(
                    "group flex items-center justify-center rounded-md font-medium text-muted-foreground transition-colors cursor-pointer select-none whitespace-nowrap shrink-0",
                    "hover:text-foreground",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    "data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs data-[state=active]:font-semibold",
                    "disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none",
                    sizeStyles.pillTab,
                    tabClassName,
                    tab.className
                  )}
                >
                  {renderIcon(tab.icon, isActive, sizeStyles.icon, tab.tone)}
                  <span>{tab.label}</span>
                  {showBadge && (
                    <Badge
                      variant={tab.badgeVariant ?? (isActive ? "default" : "secondary")}
                      radius="full"
                      className={cn("shrink-0 tabular-nums", sizeStyles.badge)}
                    >
                      {tab.badgeCount}
                    </Badge>
                  )}
                </TabsPrimitive.Trigger>
              );
            })}
          </TabsPrimitive.List>
          {rightContent && <div className="ml-auto flex items-center gap-2">{rightContent}</div>}
        </div>
      </TabsPrimitive.Root>
    );
  }

  // Underline variant (Default - ReUI line tabs with active indicator)
  return (
    <TabsPrimitive.Root
      value={activeTab}
      onValueChange={(val) => onTabChange(val as T)}
      className={cn("w-full font-sans", className)}
    >
      <div className="border-b border-border flex items-center gap-1 relative w-full">
        {/* Left Scroll Chevron Arrow */}
        {shouldRenderButtons && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={!canScrollLeft}
            onClick={() => handleScroll("left")}
            className={cn(
              sizeStyles.scrollButton,
              "shrink-0 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer",
              !canScrollLeft && "opacity-20 cursor-default pointer-events-none"
            )}
            aria-label="Scroll tabs left"
            title="Scroll tabs left"
          >
            <ChevronLeft size={sizeStyles.chevronIcon} />
          </Button>
        )}

        {/* Scrollable Tabs Track */}
        <TabsPrimitive.List
          ref={containerRef}
          aria-label={ariaLabel}
          id={tablistId}
          onScroll={updateScrollState}
          className={cn(
            "flex-1 flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none scroll-smooth -mb-px touch-pan-x",
            trackClassName
          )}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const showBadge = shouldShowBadge(
              tab.badgeCount,
              tab.showZero ?? showZeroBadges
            );
            return (
              <TabsPrimitive.Trigger
                key={tab.id}
                value={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                disabled={tab.disabled}
                title={tab.title}
                className={cn(
                  "group relative inline-flex items-center justify-center whitespace-nowrap font-medium text-muted-foreground transition-colors cursor-pointer select-none shrink-0",
                  "hover:text-foreground",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "data-[state=active]:text-foreground data-[state=active]:font-semibold",
                  "after:absolute after:bottom-0 after:inset-x-0 after:h-0.5 after:bg-foreground after:opacity-0 after:transition-opacity after:duration-200 data-[state=active]:after:opacity-100",
                  "disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none",
                  sizeStyles.tab,
                  tabClassName,
                  tab.className
                )}
              >
                {renderIcon(tab.icon, isActive, sizeStyles.icon, tab.tone)}
                <span>{tab.label}</span>
                {showBadge && (
                  <Badge
                    variant={tab.badgeVariant ?? (isActive ? "default" : "secondary")}
                    radius="full"
                    className={cn("shrink-0 tabular-nums", sizeStyles.badge)}
                  >
                    {tab.badgeCount}
                  </Badge>
                )}
              </TabsPrimitive.Trigger>
            );
          })}
        </TabsPrimitive.List>

        {/* Right Scroll Chevron Arrow */}
        {shouldRenderButtons && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={!canScrollRight}
            onClick={() => handleScroll("right")}
            className={cn(
              sizeStyles.scrollButton,
              "shrink-0 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer",
              !canScrollRight && "opacity-20 cursor-default pointer-events-none"
            )}
            aria-label="Scroll tabs right"
            title="Scroll tabs right"
          >
            <ChevronRight size={sizeStyles.chevronIcon} />
          </Button>
        )}

        {rightContent && (
          <div className="ml-auto flex items-center gap-2 pl-2 shrink-0">
            {rightContent}
          </div>
        )}
      </div>
    </TabsPrimitive.Root>
  );
}

// Dedicated SecondaryNavTabs component for sub-tabs and filter pills
export function SecondaryNavTabs<T extends string = string>(
  props: Omit<StandardNavTabsProps<T>, "variant"> & {
    variant?: "secondary" | "pills";
  }
) {
  return <StandardNavTabs {...props} variant={props.variant ?? "secondary"} />;
}

export default StandardNavTabs;

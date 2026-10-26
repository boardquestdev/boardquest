import * as React from "react";
import { ArrowUp, ArrowDown, Minus, MoreHorizontal, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type StatBadgeVariant =
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "neutral"
  | "primary";

export interface StatBadgeProps {
  text?: string | number;
  trend?: "up" | "down" | "neutral";
  variant?: StatBadgeVariant;
  className?: string;
}

export interface StatCardAction {
  label: string;
  onClick: () => void;
  icon?: LucideIcon;
  variant?: "default" | "destructive";
}

export interface StatCardProps {
  title: string;
  value: string | number;
  valuePrefix?: string;
  valueSuffix?: string;
  unit?: string;

  // Badge / Trend
  badge?: StatBadgeProps | null;
  trend?: "up" | "down" | "neutral";
  trendValue?: string | number;
  badgeText?: string | number;
  badgeVariant?: StatBadgeVariant;

  // Footer / Comparison
  footerLabel?: string;
  footerValue?: string | number;
  footerText?: React.ReactNode;
  footerChildren?: React.ReactNode;

  // Top Action
  showMoreAction?: boolean;
  onMoreClick?: () => void;
  moreActions?: StatCardAction[];
  actionMenu?: React.ReactNode;

  // Optional icon (if displayed or for metadata)
  icon?: LucideIcon;

  isLoading?: boolean;
  className?: string;
  onClick?: () => void;
}

const BADGE_VARIANTS: Record<StatBadgeVariant, string> = {
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  danger: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  neutral: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  primary: "bg-primary/10 text-primary border-primary/20",
};

export function StatCard({
  title,
  value,
  valuePrefix,
  valueSuffix,
  unit,
  badge,
  trend,
  trendValue,
  badgeText,
  badgeVariant,
  footerLabel,
  footerValue,
  footerText,
  footerChildren,
  showMoreAction = true,
  onMoreClick,
  moreActions,
  actionMenu,
  isLoading = false,
  className,
  onClick,
}: StatCardProps) {
  // Determine badge values
  const effectiveTrend = badge?.trend ?? trend;
  const effectiveText = badge?.text ?? badgeText ?? trendValue;

  let effectiveVariant: StatBadgeVariant = badge?.variant ?? badgeVariant ?? "neutral";
  if (!badge?.variant && !badgeVariant) {
    if (effectiveTrend === "up") effectiveVariant = "success";
    else if (effectiveTrend === "down") effectiveVariant = "danger";
    else if (effectiveTrend === "neutral") effectiveVariant = "neutral";
  }

  const renderBadge = () => {
    if (!effectiveText && !effectiveTrend) return null;

    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border select-none shrink-0 tracking-tight",
          BADGE_VARIANTS[effectiveVariant],
          badge?.className
        )}
      >
        {effectiveTrend === "up" && (
          <ArrowUp className="size-3 stroke-[2.5] shrink-0" />
        )}
        {effectiveTrend === "down" && (
          <ArrowDown className="size-3 stroke-[2.5] shrink-0" />
        )}
        {effectiveTrend === "neutral" && (
          <Minus className="size-3 stroke-[2.5] shrink-0" />
        )}
        {effectiveText !== undefined && effectiveText !== null && (
          <span>{effectiveText}</span>
        )}
      </span>
    );
  };

  const renderMoreAction = () => {
    if (!showMoreAction) return null;

    if (actionMenu) {
      return actionMenu;
    }

    if (moreActions && moreActions.length > 0) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="p-1 -mr-1 rounded-md text-muted-foreground/70 hover:text-foreground hover:bg-muted/50 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              aria-label="More options"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-36">
            {moreActions.map((action, i) => {
              const ActionIcon = action.icon;
              return (
                <DropdownMenuItem
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    action.onClick();
                  }}
                  className={cn(
                    "cursor-pointer text-xs",
                    action.variant === "destructive" && "text-destructive focus:text-destructive"
                  )}
                >
                  {ActionIcon && <ActionIcon className="size-3.5 mr-2" />}
                  {action.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <button
        type="button"
        className="p-1 -mr-1 rounded-md text-muted-foreground/70 hover:text-foreground hover:bg-muted/50 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
        aria-label="More options"
        onClick={(e) => {
          if (onMoreClick) {
            e.stopPropagation();
            onMoreClick();
          }
        }}
      >
        <MoreHorizontal className="size-4" />
      </button>
    );
  };

  const hasFooter =
    footerLabel !== undefined ||
    footerValue !== undefined ||
    footerText !== undefined ||
    footerChildren !== undefined;

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-4.5 sm:p-5 shadow-2xs hover:border-border transition-all duration-200 min-w-0 font-sans",
        onClick && "cursor-pointer",
        className
      )}
    >
      <div>
        {/* Top Row: Title + More Action */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-xs sm:text-[13px] font-normal text-muted-foreground truncate">
            {title}
          </span>
          {renderMoreAction()}
        </div>

        {/* Middle Row: Large Value + Trend/Status Badge */}
        <div className="mt-3.5 flex items-center flex-wrap gap-2.5 min-w-0">
          {isLoading ? (
            <Skeleton className="h-8 w-24 rounded-lg" />
          ) : (
            <div className="flex items-baseline gap-1 min-w-0">
              {valuePrefix && (
                <span className="text-xl sm:text-2xl font-bold text-foreground">
                  {valuePrefix}
                </span>
              )}
              <span className="text-2xl sm:text-[28px] font-bold text-foreground tracking-tight leading-none truncate font-sans">
                {typeof value === "number" ? value.toLocaleString() : value}
              </span>
              {valueSuffix && (
                <span className="text-xl sm:text-2xl font-bold text-foreground">
                  {valueSuffix}
                </span>
              )}
              {unit && (
                <span className="text-xs font-semibold text-muted-foreground ml-1">
                  {unit}
                </span>
              )}
            </div>
          )}

          {!isLoading && renderBadge()}
        </div>
      </div>

      {/* Divider & Footer Section */}
      {hasFooter && (
        <div className="min-w-0 mt-3.5">
          <div className="border-t border-border/50 mb-3" />

          {isLoading ? (
            <Skeleton className="h-4 w-3/4 rounded" />
          ) : footerText ? (
            <div className="text-[11px] sm:text-xs text-muted-foreground truncate leading-normal">
              {footerText}
            </div>
          ) : (
            footerLabel !== undefined && (
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate leading-normal">
                {footerLabel}
                {footerLabel.endsWith(":") ? " " : ": "}
                {footerValue !== undefined && (
                  <span className="font-medium text-foreground">{footerValue}</span>
                )}
              </p>
            )
          )}

          {footerChildren && <div className="mt-2 min-w-0">{footerChildren}</div>}
        </div>
      )}
    </div>
  );
}

export default StatCard;

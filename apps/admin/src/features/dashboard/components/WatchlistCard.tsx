import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export interface WatchlistCardProps {
  icon: React.ComponentType<{ className?: string }>;
  iconClassName?: string;
  iconBgClassName?: string;
  title: string;
  headerControl?: React.ReactNode;
  headerLink?: {
    to: string;
    label: string;
  };
  viewLink?: string;
  viewLabel?: string;
  onViewClick?: () => void;
  footer?: React.ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyState?: {
    icon?: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
  };
  children?: React.ReactNode;
  className?: string;
}

export function WatchlistCard({
  icon: Icon,
  iconClassName = "size-4",
  iconBgClassName: _iconBgClassName = "bg-muted text-muted-foreground",
  title,
  headerControl,
  headerLink: _headerLink,
  viewLink,
  viewLabel = "View",
  onViewClick,
  footer,
  isLoading,
  isEmpty,
  emptyState,
  children,
  className = "",
}: WatchlistCardProps) {
  return (
    <Card
      size="sm"
      className={`font-sans hover:border-foreground/20 transition-colors flex flex-col justify-between h-full gap-0 ${className}`}
    >
      {/* Uniform Card Header */}
      <CardHeader className="flex flex-row items-center justify-between border-b border-border pt-0 px-4 pb-2.5 gap-2 shrink-0 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div
            className={`size-3.5 flex items-center justify-center shrink-0`}
          >
            <Icon className={iconClassName} />
          </div>
          <CardTitle className="text-xs! font-semibold text-foreground truncate shrink-0">
            {title}
          </CardTitle>
        </div>
        {headerControl && (
          <div className="flex items-center min-w-0">{headerControl}</div>
        )}
      </CardHeader>

      {/* Uniform Card Content with clean edge-to-edge dividing borders */}
      <CardContent className="p-0 flex-1 flex flex-col justify-between min-h-0">
        {isLoading ? (
          <WatchlistSkeleton count={4} />
        ) : isEmpty && emptyState ? (
          <WatchlistEmptyState
            icon={emptyState.icon}
            title={emptyState.title}
            description={emptyState.description}
          />
        ) : (
          <div className="flex flex-col divide-y divide-border/60 flex-1">
            {children}
          </div>
        )}
      </CardContent>

      {/* Uniform Card Footer with View Action */}
      {(viewLink || onViewClick || footer) && (
        <CardFooter className="p-2.5 px-3 border-t border-border bg-muted/10 flex items-center justify-center shrink-0">
          {footer ? (
            footer
          ) : viewLink ? (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="w-full text-xs font-semibold gap-1.5 cursor-pointer hover:bg-muted"
            >
              <Link to={viewLink}>
                <span>{viewLabel}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onViewClick}
              className="w-full text-xs font-semibold gap-1.5 cursor-pointer hover:bg-muted"
            >
              <span>{viewLabel}</span>
              <ArrowRight className="size-3.5" />
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

export interface WatchlistCardItemProps {
  avatar?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badges?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
  variant?: "default" | "destructive" | "warning";
  className?: string;
}

export function WatchlistCardItem({
  avatar,
  title,
  subtitle,
  badges,
  action,
  variant = "default",
  className = "",
}: WatchlistCardItemProps) {
  const bgClass =
    variant === "destructive"
      ? "bg-destructive/[0.04] hover:bg-destructive/[0.08]"
      : variant === "warning"
        ? "bg-amber-500/[0.04] hover:bg-amber-500/[0.08]"
        : "hover:bg-muted/40";

  return (
    <div
      className={`px-4 py-2.5 transition-colors flex flex-col gap-2  justify-between ${bgClass} ${className}`}
    >
      {/* Top Row: Avatar + Title & Subtitle + Badges & Action */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {avatar && <div className="shrink-0">{avatar}</div>}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-foreground truncate leading-tight">
              {title}
            </p>
            {subtitle && (
              <div className="text-xs text-muted-foreground truncate leading-tight mt-0.5">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
          {badges}
          {action}
        </div>
      </div>
    </div>
  );
}

export function WatchlistEmptyState({
  icon: Icon = CheckCircle2,
  title,
  description,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="py-7 px-4 text-center flex flex-col items-center justify-center gap-1.5 flex-1 min-h-[150px]">
      <div className="size-9 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
        <Icon className="size-5" />
      </div>
      <p className="text-xs font-semibold text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground max-w-[240px] leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export function WatchlistSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-col divide-y divide-border/60 flex-1 justify-between">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="px-4 py-2.5 flex flex-col gap-2 min-h-[82px] justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="size-7 rounded-full shrink-0" />
              <div className="space-y-1">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-2.5 w-20" />
              </div>
            </div>
            <Skeleton className="h-4 w-16 rounded" />
          </div>
          <Skeleton className="h-1.5 w-full rounded" />
        </div>
      ))}
    </div>
  );
}

export default WatchlistCard;

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { KpiInfoPopover, type KpiInfoData } from "./KpiInfoPopover";

export interface KpiCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  subtitle?: string;
  target?: string | number;
  progress?: number;
  showProgress?: boolean;
  showRadial?: boolean;
  accentColor?: "default" | "emerald" | "amber" | "rose" | string;
  viewLink?: string;
  info?: KpiInfoData;
  isLoading?: boolean;
  className?: string;
  onClick?: () => void;
  actionLabel?: string;
  onActionClick?: () => void;
  formatCount?: boolean;
  isSelected?: boolean;
}

export function KpiCard({
  icon: Icon,
  title,
  value,
  subtitle,
  target,
  progress: _progress,
  showProgress: _showProgress,
  showRadial: _showRadial,
  accentColor: _accentColor,
  isLoading = false,
  viewLink,
  info,
  className,
  onClick,
  actionLabel,
  onActionClick,
  formatCount = true,
  isSelected = false,
}: KpiCardProps) {
  const navigate = useNavigate();

  const formatDisplayValue = (val: string | number) => {
    if (typeof val === "number") {
      if (formatCount && val >= 0 && val < 10) {
        return `0${val}`;
      }
      return val.toLocaleString();
    }
    return val;
  };

  const hasAction = Boolean(viewLink || onActionClick || onClick);

  return (
    <Card
      size="sm"
      onClick={onClick}
      className={cn(
        "group relative hover:border-foreground/20 transition-colors cursor-pointer rounded-md flex flex-col justify-between p-4 min-w-0 font-sans",
        isSelected && "ring-1 ring-primary/40 border-primary/40",
        className
      )}
    >
      {/* Top Row: Icon + Label + Quick Action Menu */}
      <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
            <Icon className="size-3.5 stroke-[2]" aria-hidden="true" />
          </div>
          <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
            {title}
          </CardDescription>
        </div>

        {hasAction && (
          <div className="flex items-center shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  type="button"
                  onClick={(e) => e.stopPropagation()}
                  className="text-muted-foreground/60 hover:text-foreground shrink-0 cursor-pointer"
                  title="Options"
                  aria-label={`Options for ${title}`}
                >
                  <MoreHorizontal className="size-3.5" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onActionClick) {
                      onActionClick();
                    } else if (viewLink) {
                      navigate(viewLink);
                    } else if (onClick) {
                      onClick();
                    }
                  }}
                  className="gap-2 text-xs cursor-pointer"
                >
                  <ExternalLink className="size-3 text-muted-foreground" aria-hidden="true" />
                  <span>{actionLabel || (viewLink ? "View details" : "Filter by this status")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </CardHeader>

      {/* Middle & Bottom Rows: Large Value and Contextual Subtitle + Info Popover on bottom right */}
      <CardContent className="p-0 space-y-1">
        {isLoading ? (
          <Skeleton className="h-8 w-20 rounded" />
        ) : (
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums truncate">
            {formatDisplayValue(value)}
            {target !== undefined && (
              <span className="text-sm sm:text-base font-normal text-muted-foreground ml-1.5 font-sans">
                / {typeof target === "number" ? target.toLocaleString() : target}
              </span>
            )}
          </div>
        )}

        {(subtitle || info) && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            {subtitle ? (
              <p className="text-xs text-muted-foreground truncate leading-tight min-w-0">
                {subtitle}
              </p>
            ) : (
              <span />
            )}
            {info && (
              <div className="ml-auto shrink-0">
                <KpiInfoPopover info={info} />
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default KpiCard;

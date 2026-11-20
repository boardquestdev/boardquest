import React from "react";
import { ClipboardCheck, Bell, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";

export interface EncodingTrackerHeaderProps {
  schoolYear?: string;
  incompleteCount: number;
  onNudgeAllClick: () => void;
  onReload: () => void;
  isReloading?: boolean;
}

export function EncodingTrackerHeader({
  schoolYear = "S.Y. 2025-2026",
  incompleteCount,
  onNudgeAllClick,
  onReload,
  isReloading = false,
}: EncodingTrackerHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-sans pb-1">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <ClipboardCheck className="size-5 text-primary" aria-hidden="true" />
          <span>Encoding Tracker</span>
          <Badge variant="secondary" className="font-mono text-xs tabular-nums">
            {schoolYear}
          </Badge>
        </h1>
        <p className="text-xs text-muted-foreground">
          Monitor faculty authoring targets, subject quota progress, and completion deadlines.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onNudgeAllClick}
          disabled={incompleteCount === 0}
          className="h-8 text-xs gap-1.5 cursor-pointer font-medium text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/10 rounded-md"
        >
          <Bell className="size-3.5 text-amber-500" aria-hidden="true" />
          <span>Nudge Incomplete ({incompleteCount})</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReload}
          disabled={isReloading}
          className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5 rounded-md"
          title="Reload tracker data"
        >
          <RefreshCw
            className={cn("size-3.5", isReloading && "animate-spin")}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Reload</span>
        </Button>
      </div>
    </div>
  );
}

export default EncodingTrackerHeader;

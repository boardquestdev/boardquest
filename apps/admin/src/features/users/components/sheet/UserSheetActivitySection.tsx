import { useState } from "react";
import { Activity, Clock, Loader2, ChevronDown } from "lucide-react";
import { Frame, FrameHeader, FrameTitle, FramePanel } from "@/components/reui/frame";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { useLogs, type LogItem } from "@/features/logs";

export interface UserSheetActivitySectionProps {
  userEmail?: string;
  formatDateTimeDisplay: (dateStr?: string) => string;
}

const LOGS_PAGE_SIZE = 10;

export function UserSheetActivitySection({
  userEmail,
  formatDateTimeDisplay,
}: UserSheetActivitySectionProps) {
  const [logsLimit, setLogsLimit] = useState(LOGS_PAGE_SIZE);
  const [prevUserEmail, setPrevUserEmail] = useState(userEmail);

  // Reset pagination when userEmail changes without causing cascading renders
  if (userEmail !== prevUserEmail) {
    setPrevUserEmail(userEmail);
    setLogsLimit(LOGS_PAGE_SIZE);
  }

  // Activity logs query limited by logsLimit (increments by 10)
  const {
    data: userLogs = [],
    isLoading: isLogsLoading,
    isFetching: isLogsFetching,
  } = useLogs({
    search: userEmail || "",
    limit: logsLimit,
  });

  return (
    <Frame className="border border-border rounded-xl bg-card overflow-hidden p-0 gap-0">
      <FrameHeader className="border-b border-border/60 pb-3">
        <FrameTitle className="text-sm font-semibold flex items-center gap-2">
          <Activity className="size-4 text-primary" aria-hidden="true" />
          <span>Activity & Audit Trail</span>
        </FrameTitle>
      </FrameHeader>

      <FramePanel className="p-0">
        {isLogsLoading ? (
          <div className="p-4 space-y-2">
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </div>
        ) : userLogs.length > 0 ? (
          <div className="divide-y divide-border">
            {userLogs.map((log: LogItem & { module?: string; timestamp?: string }, idx: number) => {
              const dateStr = log.timestamp || log.createdAt;
              return (
                <div
                  key={log.id || idx}
                  className="p-3.5 sm:p-4 hover:bg-muted/30 transition-colors flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">
                      {log.action || log.message || "User event"}
                    </p>
                    <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
                      {log.module && (
                        <Badge variant="outline" size="xs">
                          {log.module}
                        </Badge>
                      )}
                      <span className="flex items-center gap-1 text-[11px]">
                        <Clock className="size-3" aria-hidden="true" />
                        <span>{formatDateTimeDisplay(dateStr)}</span>
                      </span>
                    </div>
                  </div>
                  {log.level && (
                    <Badge
                      variant="outline"
                      size="xs"
                      className="uppercase font-mono shrink-0"
                    >
                      {log.level}
                    </Badge>
                  )}
                </div>
              );
            })}

            {userLogs.length >= logsLimit && (
              <div className="p-3 text-center border-t border-border/60 bg-muted/10">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setLogsLimit((prev) => prev + LOGS_PAGE_SIZE)
                  }
                  disabled={isLogsFetching}
                  className="gap-1.5 text-xs font-semibold cursor-pointer"
                  aria-label="View more activity logs"
                >
                  {isLogsFetching ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      <span>Loading...</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                      <span>View More</span>
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <Activity className="size-8 text-muted-foreground/50" aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No Activity Logs</EmptyTitle>
                <EmptyDescription>
                  No audit or activity entries recorded for this user yet.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </FramePanel>
    </Frame>
  );
}

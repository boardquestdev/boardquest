import { useState, useMemo } from "react";
import {
  ClipboardCheck,
  AlertTriangle,
  Hourglass,
  Clock,
  CalendarClock,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEncodingTrackerOverview } from "@/features/question-bank/api/useEncodingTracker";
import type { FacultyTrackItem } from "@/features/question-bank/types/encodingTracker.types";
import {
  WatchlistCard,
  WatchlistCardItem,
} from "./WatchlistCard";

interface FacultyEncodingWatchCardProps {
  onNudgeClick?: (item: FacultyTrackItem) => void;
  limit?: number;
  viewLink?: string;
  viewLabel?: string;
}

export function FacultyEncodingWatchCard({
  onNudgeClick: _onNudgeClick,
  limit = 4,
  viewLink = "/question-bank/tracker",
  viewLabel = "View",
}: FacultyEncodingWatchCardProps) {
  // C4: Date.now() initialized once via lazy useState for relative deadline day computation
  const [now] = useState(() => Date.now());
  const [activeStatus, setActiveStatus] = useState<string>("ALL");

  const { data, isLoading } = useEncodingTrackerOverview({
    status: "INCOMPLETE",
  });

  const rawItems = useMemo(() => data?.items || [], [data?.items]);
  const overdueCount = useMemo(
    () => rawItems.filter((i) => i.status === "OVERDUE").length,
    [rawItems],
  );
  const inProgressCount = useMemo(
    () => rawItems.filter((i) => i.status === "IN_PROGRESS").length,
    [rawItems],
  );
  const notStartedCount = useMemo(
    () => rawItems.filter((i) => i.status === "NOT_STARTED").length,
    [rawItems],
  );

  const filteredItems = useMemo(() => {
    return rawItems
      .filter((item) => {
        if (activeStatus === "ALL") return true;
        return item.status === activeStatus;
      })
      .sort((a, b) => {
        if (a.status === "OVERDUE" && b.status !== "OVERDUE") return -1;
        if (b.status === "OVERDUE" && a.status !== "OVERDUE") return 1;
        return a.progressPercentage - b.progressPercentage;
      });
  }, [rawItems, activeStatus]);

  const displayItems = useMemo(
    () => filteredItems.slice(0, limit),
    [filteredItems, limit],
  );

  return (
    <WatchlistCard
      icon={ClipboardCheck}
      iconBgClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
      title="Faculty Quota Watchlist"
      viewLink={viewLink}
      viewLabel={viewLabel}
      headerControl={
        <Select value={activeStatus} onValueChange={setActiveStatus} >
          <SelectTrigger
            size="sm"
            
            className="h-6 text-xs px-2 gap-1 border-border/80 bg-muted/40 font-medium shrink-0 cursor-pointer"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectItem value="ALL" className="text-xs cursor-pointer">
              All 
            </SelectItem>
            <SelectItem value="OVERDUE" className="text-xs cursor-pointer">
              Overdue 
            </SelectItem>
            <SelectItem value="IN_PROGRESS" className="text-xs cursor-pointer">
              In Progress 
            </SelectItem>
            <SelectItem value="NOT_STARTED" className="text-xs cursor-pointer">
              Not Started
            </SelectItem>
          </SelectContent>
        </Select>
      }
   
      isLoading={isLoading}
      isEmpty={displayItems.length === 0}
      emptyState={{
        title: "All Faculty Targets Completed",
        description:
          activeStatus === "OVERDUE"
            ? "No faculty members currently have overdue question quotas."
            : activeStatus === "NOT_STARTED"
              ? "All teachers have started encoding their assigned questions."
              : "Every assigned teacher has met their question encoding quota.",
      }}
    >
      {displayItems.map((item) => {
        const isOverdue = item.status === "OVERDUE";
        const isNotStarted = item.status === "NOT_STARTED";
        const teacherInitials = (item.teacher.name || "T")
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase();

        const daysLeft = item.deadline
          ? Math.ceil(
              (new Date(item.deadline).getTime() - now) /
                (1000 * 60 * 60 * 24),
            )
          : null;
        const noQuotaSet = item.targetCount === 0;

        return (
          <WatchlistCardItem
            key={item.id}
            variant={isOverdue ? "destructive" : "default"}
            avatar={
              <Avatar className="size-7 border border-border">
                <AvatarImage src={item.teacher.avatarUrl || undefined} />
                <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                  {teacherInitials}
                </AvatarFallback>
              </Avatar>
            }
            title={item.teacher.name}
            subtitle={item.subject.name}
            badges={
              <>
                {daysLeft !== null && (
                  <span
                    className={`inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded border ${
                      daysLeft <= 0
                        ? "bg-destructive/10 text-destructive border-destructive/20"
                        : daysLeft <= 3
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20"
                          : "bg-muted text-muted-foreground border-border/60"
                    }`}
                  >
                    <CalendarClock className="size-3" />
                    <span>{daysLeft <= 0 ? "Past due" : `${daysLeft}d left`}</span>
                  </span>
                )}
                <Badge
                  variant={
                    isOverdue
                      ? "destructive"
                      : isNotStarted
                        ? "secondary"
                        : "warning"
                  }
                  className="text-xs px-1.5 py-0"
                >
                  {isOverdue ? (
                    <span className="flex items-center gap-0.5">
                      <AlertTriangle className="size-3" /> Overdue
                    </span>
                  ) : isNotStarted ? (
                    <span className="flex items-center gap-0.5">
                      <Clock className="size-3" /> Not Started
                    </span>
                  ) : (
                    <span className="flex items-center gap-0.5">
                      <Hourglass className="size-3" /> In Progress
                    </span>
                  )}
                </Badge>
              </>
            }
            
            
          />
        );
      })}
    </WatchlistCard>
  );
}

export default FacultyEncodingWatchCard;

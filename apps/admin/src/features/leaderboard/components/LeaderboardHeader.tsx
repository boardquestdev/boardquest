import { Trophy } from "lucide-react";
import { Badge } from "@/components/reui/badge";

interface LeaderboardHeaderProps {
  totalCount?: number;
}

export default function LeaderboardHeader({ totalCount }: LeaderboardHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Trophy className="size-5 text-primary" aria-hidden="true" />
          <span>Leaderboards</span>
          {/* {typeof totalCount === "number" && (
            <Badge variant="secondary" className="font-mono text-xs">
              {totalCount} Candidate{totalCount === 1 ? "" : "s"}
            </Badge>
          )} */}
        </h1>
        <p className="text-xs text-muted-foreground">
          Real-time student rankings compiled from activity and quiz performance.
        </p>
      </div>
    </div>
  );
}

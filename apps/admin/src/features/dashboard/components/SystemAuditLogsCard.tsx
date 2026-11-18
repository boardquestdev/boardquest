import { Link } from "react-router-dom";
import { Activity, ArrowRight, ShieldAlert, Clock } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLogs, type LogItem } from "@/features/logs";

export function SystemAuditLogsCard() {
  const { data: logs = [], isLoading } = useLogs();
  const displayLogs = (Array.isArray(logs) ? logs : []).slice(0, 5);

  const getLevelBadge = (level: string) => {
    switch (level?.toUpperCase()) {
      case "ERROR":
      case "FATAL":
        return (
          <Badge variant="destructive" className="text-xs px-1.5 py-0 shrink-0">
            {level}
          </Badge>
        );
      case "WARN":
        return (
          <Badge variant="warning" className="text-xs px-1.5 py-0 shrink-0">
            {level}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs px-1.5 py-0 shrink-0">
            {level || "INFO"}
          </Badge>
        );
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "Just now";
    }
  };

  return (
    <Card size="sm" className="font-sans hover:border-foreground/20 transition-colors flex flex-col justify-between">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-2.5 p-0">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Activity className="text-primary size-4" />
          <span>System Audit Logs</span>
        </CardTitle>
        <Link
          to="/logs-management"
          className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
        >
          View All Logs <ArrowRight className="size-3" />
        </Link>
      </CardHeader>

      <CardContent className="p-0 pt-1">
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground animate-pulse text-xs font-medium">
            Loading audit logs...
          </div>
        ) : displayLogs.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
            <ShieldAlert className="size-7 text-muted-foreground/40" />
            <p className="text-xs font-semibold">No audit logs recorded yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {displayLogs.map((log: LogItem) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-2 bg-muted/20 hover:bg-muted/50 rounded-lg border border-border/70 transition-colors gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {getLevelBadge(log.level)}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground leading-tight truncate max-w-[170px] md:max-w-[220px]">
                      {log.action || log.message || "System Action"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate max-w-[170px] md:max-w-[220px] leading-tight">
                      {log.userEmail || log.source || "System"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground shrink-0 font-mono">
                  <Clock className="size-3" />
                  <span>{formatTime(log.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SystemAuditLogsCard;

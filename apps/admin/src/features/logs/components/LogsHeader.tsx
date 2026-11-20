import { ScrollText, RefreshCw, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";

interface LogsHeaderProps {
  isLoading: boolean;
  totalLogs?: number;
  onRefresh: () => void;
  onExportCSV: () => void;
  onOpenClearDialog: () => void;
}

export default function LogsHeader({
  isLoading,
  totalLogs,
  onRefresh,
  onExportCSV,
  onOpenClearDialog,
}: LogsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <ScrollText className="size-5 text-primary" aria-hidden="true" />
          <span>Activity Logs</span>
          {typeof totalLogs === "number" && (
            <Badge variant="secondary" className="font-mono text-xs">
              {totalLogs} {totalLogs === 1 ? "Entry" : "Entries"}
            </Badge>
          )}
        </h1>
        <p className="text-xs text-muted-foreground">
          Monitor real-time system events, authentication attempts, and audit trail.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          className="h-8 text-xs font-semibold gap-1.5 cursor-pointer shadow-2xs"
          disabled={isLoading}
        >
          <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} aria-hidden="true" />
          <span>Refresh</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExportCSV}
          className="h-8 text-xs font-semibold gap-1.5 cursor-pointer shadow-2xs"
        >
          <Download className="size-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </Button>

        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={onOpenClearDialog}
          className="h-8 text-xs font-semibold gap-1.5 cursor-pointer shadow-2xs"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>Clear Logs</span>
        </Button>
      </div>
    </div>
  );
}

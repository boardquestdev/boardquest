import { useState } from "react";
import {
  Terminal,
  ScrollText,
  User,
  Globe,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Flame,
  AlertCircle,
  AlertTriangle,
  Info,
} from "lucide-react";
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
import { showFeedback } from "@/components/modal";
import { DataTablePagination } from "@/components/custom/pagination";
import type { LogItem, LogLevelType } from "@/features/logs";

interface LogTableProps {
  logs: LogItem[];
  totalLogs: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  onNext: () => void;
  onPrevious: () => void;
  onPageSelect: (page: number) => void;
  isLoading: boolean;
  selectedLevel: string;
  searchTerm: string;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  onResetFilters?: () => void;
}

export default function LogTable({
  logs,
  totalLogs,
  currentPage,
  totalPages,
  hasNextPage,
  onNext,
  onPrevious,
  onPageSelect,
  isLoading,
  selectedLevel,
  searchTerm,
  pageSize = 20,
  onPageSizeChange,
  onResetFilters,
}: LogTableProps) {
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleToggleExpand = (id: string) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  const handleCopyMetadata = (id: string, metadata: string) => {
    navigator.clipboard.writeText(metadata);
    setCopiedId(id);
    showFeedback.success("Copied log metadata to clipboard.");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderLevelBadge = (level: LogLevelType) => {
    switch (level) {
      case "FATAL":
        return (
          <Badge variant="destructive" className="font-bold text-[10px] gap-1 shrink-0">
            <Flame className="size-3" aria-hidden="true" />
            FATAL
          </Badge>
        );
      case "ERROR":
        return (
          <Badge variant="destructive-light" className="font-bold text-[10px] gap-1 shrink-0">
            <AlertCircle className="size-3" aria-hidden="true" />
            ERROR
          </Badge>
        );
      case "WARN":
        return (
          <Badge variant="warning-light" className="font-bold text-[10px] gap-1 shrink-0">
            <AlertTriangle className="size-3" aria-hidden="true" />
            WARN
          </Badge>
        );
      case "INFO":
      default:
        return (
          <Badge variant="secondary" className="font-bold text-[10px] gap-1 shrink-0">
            <Info className="size-3 text-blue-500" aria-hidden="true" />
            INFO
          </Badge>
        );
    }
  };

  const startIdx = totalLogs === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalLogs);

  return (
    <div className="flex flex-col font-sans w-full">
      {/* Stream Sub-Header */}
      <div className="p-2.5 px-4 border-b border-foreground/10 bg-muted/40 flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5 font-mono">
          <Terminal className="size-3.5 text-primary" aria-hidden="true" />
          Live Audit Stream ({startIdx}–{endIdx} of {totalLogs} Entries)
        </span>

        <span className="text-[10px] font-mono text-muted-foreground">
          Showing {selectedLevel} events
        </span>
      </div>

      {isLoading ? (
        <div className="p-4 space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="p-3 border border-border/60 rounded-md bg-card flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Skeleton className="h-5 w-14 rounded-full bg-muted" />
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex gap-2">
                    <Skeleton className="h-3.5 w-28 bg-muted" />
                    <Skeleton className="h-3.5 w-16 bg-muted" />
                    <Skeleton className="h-3.5 w-32 bg-muted" />
                  </div>
                  <Skeleton className="h-3 w-3/4 bg-muted" />
                </div>
              </div>
              <Skeleton className="size-7 rounded-md bg-muted" />
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="py-12 px-4">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ScrollText className="size-4" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-xs font-semibold">
                No Log Entries Found
              </EmptyTitle>
              <EmptyDescription className="text-xs">
                {searchTerm || selectedLevel !== "ALL"
                  ? `No audit logs match level filter "${selectedLevel}" and search query "${searchTerm}".`
                  : "No audit events recorded yet in the system stream."}
              </EmptyDescription>
            </EmptyHeader>
            {(searchTerm || selectedLevel !== "ALL") && onResetFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetFilters}
                className="cursor-pointer text-xs mt-2"
              >
                Reset filters
              </Button>
            )}
          </Empty>
        </div>
      ) : (
        <div className="divide-y divide-foreground/10 overflow-y-auto max-h-[480px] md:max-h-[560px] xl:max-h-[640px]">
          {logs.map((log: LogItem) => {
            const isExpanded = expandedLogId === log.id;
            const formattedDate = new Date(log.createdAt).toLocaleString(
              "en-US",
              {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              },
            );

            return (
              <div
                key={log.id}
                className="hover:bg-muted/30 transition-colors"
              >
                {/* Main Row Summary */}
                <div
                  onClick={() => handleToggleExpand(log.id)}
                  className="py-2.5 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className="shrink-0">
                      {renderLevelBadge(log.level)}
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-foreground font-mono">
                          {log.action}
                        </span>
                        {log.source && (
                          <span className="text-[10px] font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                            {log.source}
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {formattedDate}
                        </span>
                      </div>

                      <p className="text-xs text-foreground/90 font-medium truncate" title={log.message}>
                        {log.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 justify-between md:justify-end">
                    {log.userEmail && (
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1 max-w-[200px] truncate" title={log.userEmail}>
                        <User className="size-3 text-muted-foreground/70 shrink-0" aria-hidden="true" />
                        <span className="truncate">{log.userEmail}</span>
                      </span>
                    )}

                    {log.ipAddress && (
                      <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                        <Globe className="size-3 text-muted-foreground/70 shrink-0" aria-hidden="true" />
                        {log.ipAddress}
                      </span>
                    )}

                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                      aria-label={isExpanded ? "Collapse metadata" : "Expand metadata"}
                    >
                      {isExpanded ? (
                        <ChevronUp className="size-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="size-3.5" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Expandable Stack Trace / JSON Metadata Viewer */}
                {isExpanded && (
                  <div className="p-3 px-4 bg-muted/40 text-foreground border-t border-foreground/10 text-xs font-mono">
                    <div className="flex items-center justify-between pb-1.5 border-b border-foreground/10 mb-2">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <Terminal className="size-3.5 text-primary" aria-hidden="true" />
                        Metadata Inspector & Stack Trace
                      </span>

                      {log.metadata && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyMetadata(log.id, log.metadata!);
                          }}
                          className="h-6 text-[10px] text-muted-foreground hover:text-foreground hover:bg-muted rounded-md px-2 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === log.id ? (
                            <>
                              <Check className="size-3 text-emerald-500" aria-hidden="true" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3" aria-hidden="true" />
                              <span>Copy JSON</span>
                            </>
                          )}
                        </Button>
                      )}
                    </div>

                    <div className="space-y-1.5 overflow-x-auto text-[11px]">
                      <div>
                        <span className="text-muted-foreground">Log ID: </span>
                        <span className="text-foreground font-mono">{log.id}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Message: </span>
                        <span className="text-foreground">{log.message}</span>
                      </div>
                      {log.metadata ? (
                        <pre className="p-2.5 bg-background rounded-md border border-border text-foreground font-mono text-[10.5px] overflow-x-auto whitespace-pre-wrap">
                          {(() => {
                            try {
                              return JSON.stringify(
                                JSON.parse(log.metadata),
                                null,
                                2,
                              );
                            } catch {
                              return log.metadata;
                            }
                          })()}
                        </pre>
                      ) : (
                        <span className="text-muted-foreground italic text-[10px]">
                          No extra metadata attached.
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Integrated Table Footer Pagination */}
      {!isLoading && totalLogs > 0 && (
        <DataTablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalLogs}
          pageSize={pageSize}
          pageSizeOptions={[10, 20, 50, 100]}
          onPageSizeChange={onPageSizeChange}
          hasNextPage={hasNextPage}
          hasPreviousPage={currentPage > 1}
          onNext={onNext}
          onPrevious={onPrevious}
          itemLabel="log entries"
          variant="table-footer"
        />
      )}
    </div>
  );
}

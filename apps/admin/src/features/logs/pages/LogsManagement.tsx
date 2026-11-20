import { useState } from "react";
import { useLogs, useLogStats, useClearLogs } from "@/features/logs";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/reui/badge";
import { ScrollText, Info, AlertTriangle, AlertCircle, Flame } from "lucide-react";
import LogsHeader from "../components/LogsHeader";
import LogStatsCards from "../components/LogStatsCards";
import LogFilters from "../components/LogFilters";
import LogTable from "../components/LogTable";
import { useConfirm, showFeedback } from "@/components/modal";

export default function LogsManagement() {
  const [selectedLevel, setSelectedLevel] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const { confirm } = useConfirm();

  // Pagination State (Limit 20 logs per page to boost UI performance)
  const [currentPage, setCurrentPage] = useState(1);
  const LOGS_PER_PAGE = 20;

  const handleLevelChange = (level: string) => {
    setSelectedLevel(level);
    setCurrentPage(1);
  };

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSelectedLevel("ALL");
    setSearchTerm("");
    setCurrentPage(1);
  };

  const { data: rawLogs = [], isLoading: isLogsLoading, refetch } = useLogs({
    level: selectedLevel,
    search: searchTerm,
  });

  const { data: stats, isLoading: isStatsLoading } = useLogStats();
  const clearLogsMutation = useClearLogs();

  const [pageSize, setPageSize] = useState(LOGS_PER_PAGE);

  const logs = Array.isArray(rawLogs) ? rawLogs : [];
  const totalLogs = logs.length;
  const totalPages = Math.max(1, Math.ceil(totalLogs / pageSize));
  const hasNextPage = currentPage < totalPages;

  const paginatedLogs = logs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleNext = () => {
    if (hasNextPage) setCurrentPage((p) => p + 1);
  };

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handlePageSelect = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleOpenClearDialog = async () => {
    const confirmed = await confirm({
      title: "Clear Audit Log History?",
      description:
        "This action will purge all current system audit logs (INFO, WARN, ERROR, FATAL). This action cannot be undone.",
      variant: "destructive",
      confirmText: "Confirm Purge",
    });

    if (!confirmed) return;

    clearLogsMutation.mutate(undefined, {
      onSuccess: () => {
        showFeedback.success("Cleared system audit logs.");
      },
      onError: (err: any) => {
        showFeedback.error(
          err.response?.data?.message || "Failed to clear logs."
        );
      },
    });
  };

  // Export visible logs to CSV
  const handleExportCSV = () => {
    if (logs.length === 0) {
      showFeedback.error("No log entries available to export.");
      return;
    }

    const headers = [
      "ID",
      "Level",
      "Timestamp",
      "Action",
      "Source",
      "User Email",
      "IP Address",
      "Message",
      "Metadata",
    ];
    const rows = logs.map((l) => [
      l.id,
      l.level,
      new Date(l.createdAt).toISOString(),
      `"${l.action || ""}"`,
      `"${l.source || ""}"`,
      `"${l.userEmail || ""}"`,
      `"${l.ipAddress || ""}"`,
      `"${(l.message || "").replace(/"/g, '""')}"`,
      `"${(l.metadata || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `system_logs_${selectedLevel.toLowerCase()}_${
        new Date().toISOString().split("T")[0]
      }.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showFeedback.success(`Exported ${logs.length} log records to CSV.`);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground pb-12">
      {/* ── Header ── */}
      <LogsHeader
        isLoading={isLogsLoading}
        totalLogs={stats?.total ?? totalLogs}
        onRefresh={refetch}
        onExportCSV={handleExportCSV}
        onOpenClearDialog={handleOpenClearDialog}
      />

      {/* ── KPI Stats Cards ── */}
      <LogStatsCards
        stats={stats}
        isStatsLoading={isStatsLoading}
        totalLogsFallback={totalLogs}
        selectedLevel={selectedLevel}
        onSelectLevel={handleLevelChange}
      />

      {/* ── Level Navigation Line Tabs ── */}
      <div className="flex items-center justify-between">
        <Tabs
          value={selectedLevel}
          onValueChange={(val) => handleLevelChange(val)}
        >
          <TabsList variant="line" className="h-9">
            <TabsTrigger
              value="ALL"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <ScrollText className="size-3.5" aria-hidden="true" />
              <span>All Logs</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {stats?.total ?? totalLogs}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="INFO"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Info className="size-3.5 text-blue-500" aria-hidden="true" />
              <span>Info</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {stats?.info ?? 0}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="WARN"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <AlertTriangle className="size-3.5 text-amber-500" aria-hidden="true" />
              <span>Warnings</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {stats?.warn ?? 0}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="ERROR"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <AlertCircle className="size-3.5 text-destructive" aria-hidden="true" />
              <span>Errors</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {stats?.error ?? 0}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="FATAL"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Flame className="size-3.5 text-destructive" aria-hidden="true" />
              <span>Fatal</span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {stats?.fatal ?? 0}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* ── Unified DataGrid Frame: Toolbar + Stream + Pagination ── */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        {/* Integrated Toolbar */}
        <LogFilters
          selectedLevel={selectedLevel}
          onSelectLevel={handleLevelChange}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          onResetFilters={handleResetFilters}
        />

        {/* Live Stream Table */}
        <LogTable
          logs={paginatedLogs}
          totalLogs={totalLogs}
          currentPage={currentPage}
          totalPages={totalPages}
          hasNextPage={hasNextPage}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onPageSelect={handlePageSelect}
          isLoading={isLogsLoading}
          selectedLevel={selectedLevel}
          searchTerm={searchTerm}
          pageSize={pageSize}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
          onResetFilters={handleResetFilters}
        />
      </div>
    </div>
  );
}

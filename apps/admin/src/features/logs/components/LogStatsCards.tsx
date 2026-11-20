import { ScrollText, Info, AlertTriangle, AlertCircle, Flame } from "lucide-react";
import type { LogStats } from "@/features/logs";
import { KpiCard } from "@/components/custom/kpi-card";

interface LogStatsCardsProps {
  stats?: LogStats;
  isStatsLoading: boolean;
  totalLogsFallback: number;
  selectedLevel?: string;
  onSelectLevel?: (level: string) => void;
}

export default function LogStatsCards({
  stats,
  isStatsLoading,
  totalLogsFallback,
  selectedLevel,
  onSelectLevel,
}: LogStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 font-sans">
      {/* Total Volume */}
      <KpiCard
        icon={ScrollText}
        title="Total Volume"
        value={stats?.total ?? totalLogsFallback ?? 0}
        subtitle="Recorded log streams"
        isLoading={isStatsLoading}
        onClick={onSelectLevel ? () => onSelectLevel("ALL") : undefined}
        className={selectedLevel === "ALL" ? "ring-1 ring-primary/40" : undefined}
      />

      {/* INFO Logs */}
      <KpiCard
        icon={Info}
        title="INFO Logs"
        value={stats?.info ?? 0}
        subtitle="Operational events"
        isLoading={isStatsLoading}
        onClick={onSelectLevel ? () => onSelectLevel("INFO") : undefined}
        className={selectedLevel === "INFO" ? "ring-1 ring-blue-500/40" : undefined}
      />

      {/* WARN Logs */}
      <KpiCard
        icon={AlertTriangle}
        title="WARN Logs"
        value={stats?.warn ?? 0}
        subtitle="Rate & system warnings"
        isLoading={isStatsLoading}
        onClick={onSelectLevel ? () => onSelectLevel("WARN") : undefined}
        className={selectedLevel === "WARN" ? "ring-1 ring-amber-500/40" : undefined}
      />

      {/* ERROR Logs */}
      <KpiCard
        icon={AlertCircle}
        title="ERROR Logs"
        value={stats?.error ?? 0}
        subtitle="Handled exceptions"
        isLoading={isStatsLoading}
        onClick={onSelectLevel ? () => onSelectLevel("ERROR") : undefined}
        className={selectedLevel === "ERROR" ? "ring-1 ring-destructive/40" : undefined}
      />

      {/* FATAL Logs */}
      <KpiCard
        icon={Flame}
        title="FATAL Logs"
        value={stats?.fatal ?? 0}
        subtitle="Critical outages"
        isLoading={isStatsLoading}
        onClick={onSelectLevel ? () => onSelectLevel("FATAL") : undefined}
        className={selectedLevel === "FATAL" ? "ring-1 ring-destructive/40" : undefined}
      />
    </div>
  );
}

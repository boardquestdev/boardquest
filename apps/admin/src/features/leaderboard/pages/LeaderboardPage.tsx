import { useState, useMemo, useEffect } from "react";
import { useLeaderboard } from "../api/useLeaderboard";
import { StandardNavTabs, type NavTabItem } from "@/components/custom/tabs";
import { Trophy, Sparkles, Flame, ShieldCheck } from "lucide-react";
import {
  LeaderboardHeader,
  LeaderboardPodium,
  LeaderboardToolbar,
  LeaderboardTable,
  LeaderboardEmptyState,
  LeaderboardLoadingState,
} from "../components";
import type { LeaderboardStudent, LeaderboardCategory } from "../types/types";

export function LeaderboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState<LeaderboardCategory>("overall");
  const [timeHorizon, setTimeHorizon] = useState<string>("all-time");

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);

  const { data: leaderboardData, isLoading } = useLeaderboard({
    search: searchTerm,
    category,
    timeHorizon,
  });

  const students = useMemo(() => {
    return leaderboardData?.students || [];
  }, [leaderboardData?.students]);

  const totalCount = leaderboardData?.total ?? students.length;

  const top1 = students[0];
  const top2 = students[1];
  const top3 = students[2];

  // Reset page to 1 when filters or page size change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, category, timeHorizon, pageSize]);

  const totalPages = Math.ceil(totalCount / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedStudents = useMemo(() => {
    return students.slice(startIndex, startIndex + pageSize);
  }, [students, startIndex, pageSize]);

  const categoryTabs: NavTabItem<LeaderboardCategory>[] = [
    {
      id: "overall",
      label: "Overall XP",
      icon: <Trophy size={14} className="text-amber-500" />,
    },
    {
      id: "accuracy",
      label: "Accuracy",
      icon: <Sparkles size={14} className="text-emerald-500" />,
    },
    {
      id: "streak",
      label: "Streaks",
      icon: <Flame size={14} className="text-orange-500" />,
    },
    {
      id: "mastery",
      label: "Subject Mastery",
      icon: <ShieldCheck size={14} className="text-blue-500" />,
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 p-4 md:p-6 w-full font-sans bg-background text-foreground">
      {/* ── Page Header ── */}
      <LeaderboardHeader />

      {/* ── Standardized Category Navigation Tabs ── */}
      <StandardNavTabs<LeaderboardCategory>
        tabs={categoryTabs}
        activeTab={category}
        onTabChange={(newCat) => setCategory(newCat)}
        showScrollButtons="auto"
        rightContent={
          totalCount > 0 ? (
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span>Total Candidates:</span>
              <span className="text-foreground font-bold">
                {totalCount}
              </span>
            </div>
          ) : null
        }
      />

      {isLoading ? (
        <LeaderboardLoadingState />
      ) : (
        <>
          {/* ── Top 3 Podium Showcase (Only if 3+ candidates and no active search) ── */}
          {students.length >= 3 && !searchTerm && (
            <LeaderboardPodium top1={top1} top2={top2} top3={top3} />
          )}

          {/* ── Unified Search & Filter Toolbar ── */}
          <LeaderboardToolbar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            timeHorizon={timeHorizon}
            onTimeHorizonChange={setTimeHorizon}
          />

          {/* ── Main Rankings Table or Empty State ── */}
          {students.length === 0 ? (
            <LeaderboardEmptyState
              searchTerm={searchTerm}
              onResetSearch={() => setSearchTerm("")}
            />
          ) : (
            <LeaderboardTable
              students={paginatedStudents}
              totalCount={totalCount}
              startIndex={startIndex}
              pageSize={pageSize}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setCurrentPage(1);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default LeaderboardPage;

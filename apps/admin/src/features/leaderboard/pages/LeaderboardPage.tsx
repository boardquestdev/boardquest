import { useState, useMemo, useEffect } from "react";
import { useLeaderboard } from "../api/useLeaderboard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Sparkles, Flame, ShieldCheck } from "lucide-react";
import { DataTablePagination } from "@/components/custom/pagination";
import {
  LeaderboardHeader,
  LeaderboardPodium,
  LeaderboardToolbar,
  LeaderboardTable,
} from "../components";
import type { LeaderboardCategory } from "../types/types";

export function LeaderboardPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState<LeaderboardCategory>("overall");
  const [timeHorizon, setTimeHorizon] = useState<string>("all-time");

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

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

  const hasNextPage = currentPage < totalPages;
  const hasPreviousPage = currentPage > 1;

  const handleNext = () => {
    if (hasNextPage) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (hasPreviousPage) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handlePageSelect = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground pb-12">
      {/* ── Page Header ── */}
      <LeaderboardHeader totalCount={totalCount} />

      {/* ── Standardized Category Navigation Line Tabs ── */}
      <div className="flex items-center justify-between">
        <Tabs
          value={category}
          onValueChange={(val) => setCategory(val as LeaderboardCategory)}
        >
          <TabsList variant="line" className="h-9">
            <TabsTrigger
              value="overall"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Trophy className="size-3.5 text-amber-500" aria-hidden="true" />
              <span>Overall XP</span>
            </TabsTrigger>
            <TabsTrigger
              value="accuracy"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="size-3.5 text-emerald-500" aria-hidden="true" />
              <span>Accuracy</span>
            </TabsTrigger>
            <TabsTrigger
              value="streak"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Flame className="size-3.5 text-orange-500" aria-hidden="true" />
              <span>Streaks</span>
            </TabsTrigger>
            <TabsTrigger
              value="mastery"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <ShieldCheck className="size-3.5 text-blue-500" aria-hidden="true" />
              <span>Subject Mastery</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* ── Top 3 Podium Showcase (Only if 3+ candidates and no active search) ── */}
      {!isLoading && students.length >= 3 && !searchTerm && (
        <LeaderboardPodium top1={top1} top2={top2} top3={top3} />
      )}

      {/* ── Unified DataGrid Frame: Toolbar + Table/Empty/Skeleton + Pagination ── */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        {/* Integrated Toolbar */}
        <LeaderboardToolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          timeHorizon={timeHorizon}
          onTimeHorizonChange={setTimeHorizon}
        />

        {/* Content Region: Unified DataGrid Table with Pinned Pagination Footer */}
        <LeaderboardTable
          students={paginatedStudents}
          isLoading={isLoading}
          searchTerm={searchTerm}
          onResetSearch={() => setSearchTerm("")}
          totalCount={totalCount}
          startIndex={startIndex}
          pageSize={pageSize}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          onPageSelect={handlePageSelect}
          pagination={
            (totalCount > 0 || isLoading) && (
              <DataTablePagination
                currentPage={currentPage}
                hasNextPage={hasNextPage}
                hasPreviousPage={hasPreviousPage}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onPageSelect={handlePageSelect}
                totalPages={totalPages}
                totalItems={totalCount}
                pageSize={pageSize}
                pageSizeOptions={[10, 20, 30, 50]}
                onPageSizeChange={handlePageSizeChange}
                itemLabel="candidates"
                isLoading={isLoading}
                variant="table-footer"
              />
            )
          }
        />
      </div>
    </div>
  );
}

export default LeaderboardPage;

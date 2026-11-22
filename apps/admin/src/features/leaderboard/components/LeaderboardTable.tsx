import React from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { LeaderboardStudent } from "../types/types";
import LeaderboardTableRow from "./LeaderboardTableRow";
import LeaderboardPagination from "./LeaderboardPagination";
import LeaderboardEmptyState from "./LeaderboardEmptyState";

export interface LeaderboardTableProps {
  students: LeaderboardStudent[];
  totalCount?: number;
  startIndex?: number;
  pageSize?: number;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onPageSelect?: (page: number) => void;
  isLoading?: boolean;
  searchTerm?: string;
  onResetSearch?: () => void;
  pagination?: React.ReactNode;
}

export default function LeaderboardTable({
  students,
  totalCount,
  startIndex = 0,
  pageSize = 10,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onPageSizeChange,
  onPageSelect,
  isLoading = false,
  searchTerm,
  onResetSearch,
  pagination,
}: LeaderboardTableProps) {
  if (!isLoading && students.length === 0) {
    return (
      <LeaderboardEmptyState
        searchTerm={searchTerm}
        onResetSearch={onResetSearch}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto w-full">
        <Table className="w-full text-left border-collapse">
          <TableHeader className="bg-muted/40 border-b border-foreground/10 text-muted-foreground uppercase font-bold text-[10px] tracking-wider">
            <TableRow className="border-b border-foreground/10 hover:bg-transparent">
              <TableHead className="py-3 px-4 w-16 text-center h-auto">Rank</TableHead>
              <TableHead className="py-3 px-4 h-auto">Candidate</TableHead>
              <TableHead className="py-3 px-4 h-auto">Level</TableHead>
              <TableHead className="py-3 px-4 h-auto">Total XP</TableHead>
              <TableHead className="py-3 px-4 h-auto">Accuracy</TableHead>
              <TableHead className="py-3 px-4 h-auto">Streak</TableHead>
              <TableHead className="py-3 px-4 h-auto">Top Subject</TableHead>
              <TableHead className="py-3 px-4 text-right h-auto">Trend</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-foreground/10">
            {isLoading ? (
              Array.from({ length: pageSize }).map((_, idx) => (
                <TableRow key={idx} className="hover:bg-transparent">
                  <TableCell className="py-3 px-4 text-center">
                    <Skeleton className="h-5 w-10 rounded-full mx-auto bg-muted" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="size-7 rounded-full bg-muted" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-3.5 w-32 bg-muted" />
                        <Skeleton className="h-2.5 w-24 bg-muted" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-5 w-16 rounded-full bg-muted" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-4 w-20 bg-muted" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-4 w-12 bg-muted" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-4 w-16 bg-muted" />
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <Skeleton className="h-3.5 w-24 bg-muted" />
                  </TableCell>
                  <TableCell className="py-3 px-4 text-right">
                    <Skeleton className="h-4 w-10 ml-auto bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              students.map((student, idx) => (
                <LeaderboardTableRow
                  key={student.id}
                  student={student}
                  rank={student.rank || (startIndex !== undefined ? startIndex + idx + 1 : idx + 1)}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination !== undefined ? (
        pagination
      ) : (
        ((totalCount !== undefined && totalCount > 0) || isLoading) && (
          <LeaderboardPagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={totalCount}
            onPageChange={onPageChange || (() => {})}
            onPageSizeChange={onPageSizeChange}
            onPageSelect={onPageSelect}
            isLoading={isLoading}
          />
        )
      )}
    </>
  );
}

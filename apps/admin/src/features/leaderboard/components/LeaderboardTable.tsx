import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import type { LeaderboardStudent } from "../types/types";
import LeaderboardTableRow from "./LeaderboardTableRow";
import LeaderboardPagination from "./LeaderboardPagination";

interface LeaderboardTableProps {
  students: LeaderboardStudent[];
  totalCount: number;
  startIndex: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function LeaderboardTable({
  students,
  totalCount,
  pageSize,
  currentPage,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: LeaderboardTableProps) {
  return (
    <Card className="bg-card border border-border/80 rounded-2xl shadow-xs overflow-hidden w-full p-0">
      <CardHeader className="border-b border-border bg-muted/40 py-3 px-4">
        <CardTitle className="text-xs sm:text-sm font-bold flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span>Live Candidate Rankings Roster</span>
        </CardTitle>
      </CardHeader>

      <Table>
        <TableHeader className="bg-muted/50 border-b border-border text-muted-foreground uppercase font-bold text-[10px] tracking-wider">
          <TableRow>
            <TableHead className="py-3 px-4 w-16 text-center">Rank</TableHead>
            <TableHead className="py-3 px-4">Candidate</TableHead>
            <TableHead className="py-3 px-4">Level</TableHead>
            <TableHead className="py-3 px-4">Total XP</TableHead>
            <TableHead className="py-3 px-4">Accuracy</TableHead>
            <TableHead className="py-3 px-4">Streak</TableHead>
            <TableHead className="py-3 px-4">Top Subject</TableHead>
            <TableHead className="py-3 px-4 text-right">Trend</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border">
          {students.map((student) => (
            <LeaderboardTableRow key={student.id} student={student} />
          ))}
        </TableBody>
      </Table>

      {totalCount > 0 && (
        <LeaderboardPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={totalCount}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </Card>
  );
}

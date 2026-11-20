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
            {students.map((student) => (
              <LeaderboardTableRow key={student.id} student={student} />
            ))}
          </TableBody>
        </Table>
      </div>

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
    </>
  );
}

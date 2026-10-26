import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import {
  Empty,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyHeader,
} from "@/components/ui/empty";
import { StudentTableRow } from "./StudentTableRow";
import type { Candidate } from "../../api/useCandidates";

interface StudentsTableProps {
  candidates: Candidate[];
  isLoading: boolean;
  isFiltered: boolean;
  schoolYear: string;
  onAddStudentClick?: () => void;
  onBulkAddClick?: () => void;
  onViewScores: (candidateId: string) => void;
  onEdit: (candidate: Candidate) => void;
  onDelete: (candidate: Candidate) => void;
}

export function StudentsTable({
  candidates,
  isLoading,
  isFiltered,
  schoolYear,
  onAddStudentClick,
  onBulkAddClick,
  onViewScores,
  onEdit,
  onDelete,
}: StudentsTableProps) {
  return (
    <Card className="rounded-2xl border-border bg-card overflow-hidden shadow-xs py-0">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-16 text-muted-foreground gap-2">
          <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Loading students...</span>
        </div>
      ) : candidates.length === 0 ? (
        <Empty className="py-16">
          <EmptyMedia
            variant="icon"
            className="size-14 rounded-2xl bg-primary/10 text-primary border border-primary/20"
          >
            <Users className="size-7" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle className="text-base font-bold text-foreground">
              {isFiltered
                ? "No Students Match Filters"
                : `No Students in S.Y. ${schoolYear} Yet`}
            </EmptyTitle>
            <EmptyDescription className="text-xs text-muted-foreground leading-relaxed">
              {isFiltered
                ? "Try changing your search term or status filter."
                : "Add students individually or bulk paste multiple students at once."}
            </EmptyDescription>
          </EmptyHeader>

          {!isFiltered && onAddStudentClick && (
            <div className="flex items-center gap-2 pt-2">
              <Button
                onClick={onAddStudentClick}
                size="sm"
                className="font-bold text-xs rounded-xl gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Student</span>
              </Button>
              {onBulkAddClick && (
                <Button
                  variant="outline"
                  onClick={onBulkAddClick}
                  size="sm"
                  className="font-bold text-xs rounded-xl gap-1.5 cursor-pointer"
                >
                  <span>Bulk Add Students</span>
                </Button>
              )}
            </div>
          )}
        </Empty>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Student
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Student ID
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.map((cand) => (
                <StudentTableRow
                  key={cand.id}
                  candidate={cand}
                  onViewScores={onViewScores}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  );
}

import React from "react";
import { GraduationCap, UserPlus, ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { Link } from "react-router-dom";
import type { Student } from "@/features/students";
import StudentTableRow from "./StudentTableRow";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Frame, FramePanel } from "@/components/reui/frame";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import useRoleFlags from "@/hooks/useRoleFlags";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StudentTableColumnHeaderProps {
  title: string;
  columnKey: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (column: string, order?: "asc" | "desc") => void;
  className?: string;
}

function StudentTableColumnHeader({
  title,
  columnKey,
  sortBy,
  sortOrder,
  onSort,
  className,
}: StudentTableColumnHeaderProps) {
  const isSorted = sortBy === columnKey ? sortOrder : false;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 h-7 text-xs font-semibold text-muted-foreground hover:text-foreground data-[state=open]:bg-accent cursor-pointer gap-1.5 px-2 rounded-md"
            aria-label={`Sort by ${title}`}
          >
            <span>{title}</span>
            {isSorted === "desc" ? (
              <ArrowDown className="size-3.5 text-foreground" aria-hidden="true" />
            ) : isSorted === "asc" ? (
              <ArrowUp className="size-3.5 text-foreground" aria-hidden="true" />
            ) : (
              <ChevronsUpDown
                className="size-3 text-muted-foreground/60"
                aria-hidden="true"
              />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-36">
          <DropdownMenuItem
            onClick={() => onSort?.(columnKey, "asc")}
            className="cursor-pointer gap-2 text-xs"
          >
            <ArrowUp className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Ascending
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onSort?.(columnKey, "desc")}
            className="cursor-pointer gap-2 text-xs"
          >
            <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Descending
          </DropdownMenuItem>
          {isSorted && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onSort?.(columnKey, undefined)}
                className="cursor-pointer gap-2 text-xs text-muted-foreground"
              >
                <ChevronsUpDown className="size-3.5" aria-hidden="true" />
                Clear sort
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export interface StudentTableProps {
  students: Student[];
  isLoading: boolean;
  onAssignGuidance?: (student: any) => void;
  onReachOut?: (student: any) => void;
  selectedIds?: string[];
  onToggleSelect?: (studentId: string) => void;
  onToggleSelectAll?: () => void;
  isAllSelected?: boolean;
  canSelect?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  pagination?: React.ReactNode;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  onAddStudentClick?: () => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (column: string, order?: "asc" | "desc") => void;
}

export default function StudentTable({
  students,
  isLoading,
  onAssignGuidance,
  onReachOut,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  isAllSelected = false,
  canSelect = false,
  emptyTitle = "No Enrolled Students Registered",
  emptyDescription = "No students match the selected filter criteria.",
  pagination,
  onResetFilters,
  hasActiveFilters = false,
  onAddStudentClick,
  sortBy,
  sortOrder,
  onSort,
}: StudentTableProps) {
  const { isTeacher } = useRoleFlags();

  const displayStudents = students;
  const assignableCount = displayStudents.filter(
    (s: any) =>
      !(
        s.activeGuidance ||
        (s.guidanceAssignments || []).some(
          (g: any) =>
            String(g.status).toUpperCase() === "PENDING" ||
            String(g.status).toUpperCase() === "IN_PROGRESS"
        )
      )
  ).length;

  return (
    <Frame variant="default" className="w-full p-0 rounded-none border-none font-sans">
      <FramePanel className="p-0">
        {!isLoading && students.length === 0 ? (
          <div className="py-14 px-4 font-sans">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <GraduationCap className="size-5 text-muted-foreground" aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-xs font-semibold">
                  {emptyTitle}
                </EmptyTitle>
                <EmptyDescription className="text-xs">
                  {emptyDescription}
                </EmptyDescription>
              </EmptyHeader>
              {!isTeacher && (
                <div className="flex items-center gap-2 mt-2">
                  {hasActiveFilters && onResetFilters && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="cursor-pointer text-xs"
                    >
                      Reset filters
                    </Button>
                  )}
                  {onAddStudentClick ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={onAddStudentClick}
                      className="gap-1.5 cursor-pointer text-xs font-semibold"
                    >
                      <UserPlus className="size-3.5" />
                      <span>Enroll New Student</span>
                    </Button>
                  ) : (
                    <Link to="/settings?tab=add-student">
                      <Button
                        size="sm"
                        className="gap-1.5 cursor-pointer text-xs font-semibold"
                      >
                        <UserPlus className="size-3.5" />
                        <span>Enroll New Student</span>
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </Empty>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table className="w-full text-left text-xs">
              <TableHeader className="bg-muted/40">
                <TableRow className="border-b border-foreground/10 hover:bg-transparent">
                  {canSelect && (
                    <TableHead className="w-10 py-2 px-4 text-center select-none">
                      <Checkbox
                        checked={!!isAllSelected && assignableCount > 0}
                        disabled={assignableCount === 0}
                        onCheckedChange={onToggleSelectAll}
                        aria-label="Select all unassigned students on page"
                        title={
                          assignableCount === 0
                            ? "All students on this page are already assigned for guidance"
                            : "Select all unassigned students on this page"
                        }
                      />
                    </TableHead>
                  )}
                  <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                    <StudentTableColumnHeader
                      title="Student Profile"
                      columnKey="student"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={onSort}
                    />
                  </TableHead>
                  <TableHead className="py-2 px-3 text-xs font-semibold text-muted-foreground select-none">
                    <StudentTableColumnHeader
                      title="Academic Standing"
                      columnKey="academicStanding"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={onSort}
                    />
                  </TableHead>
                  <TableHead className="py-2 px-3 text-xs font-semibold text-muted-foreground select-none">
                    <StudentTableColumnHeader
                      title="Calendar Pace"
                      columnKey="calendarPace"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={onSort}
                    />
                  </TableHead>
                  <TableHead className="py-2 px-3 text-xs font-semibold text-muted-foreground select-none">
                    <StudentTableColumnHeader
                      title="Engagement"
                      columnKey="engagement"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={onSort}
                    />
                  </TableHead>
                  <TableHead className="py-2 px-4 text-right text-xs font-semibold text-muted-foreground select-none">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-foreground/10">
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, idx) => (
                    <TableRow key={idx} className="hover:bg-transparent border-b border-foreground/10">
                      {canSelect && (
                        <TableCell className="w-10 py-2.5 px-4 text-center">
                          <Skeleton className="size-4 rounded mx-auto" />
                        </TableCell>
                      )}
                      <TableCell className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <Skeleton className="size-7 rounded-full shrink-0" />
                          <div className="space-y-1 min-w-0">
                            <Skeleton className="h-3.5 w-32 rounded" />
                            <Skeleton className="h-2.5 w-44 rounded" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5 px-3">
                        <Skeleton className="h-5 w-24 rounded-full" />
                      </TableCell>
                      <TableCell className="py-2.5 px-3">
                        <Skeleton className="h-5 w-20 rounded-full" />
                      </TableCell>
                      <TableCell className="py-2.5 px-3">
                        <div className="space-y-1">
                          <Skeleton className="h-3 w-16 rounded" />
                          <Skeleton className="h-2.5 w-20 rounded" />
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5 px-4 text-right">
                        <div className="flex items-center justify-end">
                          <Skeleton className="size-8 rounded-md" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  displayStudents.map((student, idx) => (
                    <StudentTableRow
                      key={student.id || idx}
                      student={student}
                      onAssignGuidance={onAssignGuidance}
                      onReachOut={onReachOut}
                      canSelect={canSelect}
                      isSelected={selectedIds.includes(student.id)}
                      onToggleSelect={onToggleSelect}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Integrated Pagination Footer */}
        {pagination}
      </FramePanel>
    </Frame>
  );
}

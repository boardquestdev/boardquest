import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  Users,
  AlertTriangle,
  Hourglass,
  AlertCircle,
  ExternalLink,
  Bell,
  Sliders,
  Calendar,
  Layers,
  Sparkles,
  Clock,
  UserPlus,
  CalendarPlus,
  FileCheck,
  MoreHorizontal,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Frame, FramePanel } from "@/components/reui/frame";
import { DataTablePagination } from "@/components/custom/pagination";
import { ColumnHeaderFilter } from "@/components/custom/table";
import { getCategoryIcon } from "@/features/subjects";
import { AssignFacultyModal } from "@/features/subjects";
import { ExtendDeadlineModal } from "./ExtendDeadlineModal";
import { EncodingTableSkeleton } from "./EncodingTableSkeleton";
import { EncodingTableEmpty } from "./EncodingTableEmpty";
import type {
  SubjectTrackItem,
  FacultyTrackItem,
  EncodingStatus,
} from "../types/encodingTracker.types";
import { cn } from "@/lib/utils";

function getStatusBadge(status: EncodingStatus) {
  switch (status) {
    case "COMPLETED":
      return (
        <Badge variant="success-light" className="gap-1 font-medium text-xs shrink-0">
          <CheckCircle2 className="size-3 text-emerald-500" aria-hidden="true" />
          <span>Completed</span>
        </Badge>
      );
    case "IN_REVIEW":
      return (
        <Badge variant="secondary" className="gap-1 font-medium text-xs shrink-0">
          <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
          <span>Review Pending</span>
        </Badge>
      );
    case "OVERDUE":
      return (
        <Badge variant="destructive-light" className="gap-1 font-medium text-xs shrink-0">
          <AlertTriangle className="size-3 text-destructive" aria-hidden="true" />
          <span>Overdue</span>
        </Badge>
      );
    case "IN_PROGRESS":
      return (
        <Badge variant="warning-light" className="gap-1 font-medium text-xs shrink-0">
          <Hourglass className="size-3" aria-hidden="true" />
          <span>In Progress</span>
        </Badge>
      );
    case "NOT_STARTED":
    default:
      return (
        <Badge variant="secondary" className="gap-1 font-medium text-xs text-muted-foreground shrink-0">
          <AlertCircle className="size-3 text-muted-foreground" aria-hidden="true" />
          <span>Not Started</span>
        </Badge>
      );
  }
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return "None";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const statusFilterOptions = [
  {
    label: "Completed",
    value: "COMPLETED",
    icon: <CheckCircle2 className="size-3 text-emerald-500" />,
  },
  {
    label: "Review Pending",
    value: "IN_REVIEW",
    icon: <Clock className="size-3 text-sky-500" />,
  },
  {
    label: "In Progress",
    value: "IN_PROGRESS",
    icon: <Hourglass className="size-3 text-amber-500" />,
  },
  {
    label: "Overdue",
    value: "OVERDUE",
    icon: <AlertTriangle className="size-3 text-destructive" />,
  },
  {
    label: "Not Started",
    value: "NOT_STARTED",
    icon: <AlertCircle className="size-3 text-muted-foreground" />,
  },
];

interface SubjectTeachersSubTableProps {
  teachers: FacultyTrackItem[];
  onExtendDeadlineClick?: (teacher: FacultyTrackItem) => void;
}

function SubjectTeachersSubTable({
  teachers,
  onExtendDeadlineClick,
}: SubjectTeachersSubTableProps) {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const totalPages = Math.max(1, Math.ceil(teachers.length / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const paginatedTeachers = teachers.slice(startIndex, startIndex + pageSize);

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  return (
    <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden font-sans">
      <div className="overflow-x-auto">
        <Table className="w-full text-left text-xs">
          <TableHeader className="bg-muted/40">
            <TableRow className="border-b border-foreground/10 hover:bg-transparent">
              <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                Assigned Faculty
              </TableHead>
              <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none min-w-[180px]">
                Encoding Quota Progress
              </TableHead>
              <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                Status
              </TableHead>
              <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                Deadline
              </TableHead>
              <TableHead className="py-2 px-4 text-right text-xs font-semibold text-muted-foreground select-none">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-foreground/10">
            {paginatedTeachers.map((teacherTrack) => {
              const initials = teacherTrack.teacher.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              const approvedCount = teacherTrack.breakdown?.approved || 0;
              const inReviewCount = teacherTrack.breakdown?.pendingReview || 0;
              const target = Math.max(1, teacherTrack.targetCount);
              const approvedPct = Math.min(100, Math.round((approvedCount / target) * 100));
              const inReviewPct = Math.min(
                100 - approvedPct,
                Math.round((inReviewCount / target) * 100)
              );

              return (
                <TableRow
                  key={teacherTrack.id}
                  className="hover:bg-muted/40 transition-colors border-b border-foreground/10"
                >
                  {/* Faculty Info */}
                  <TableCell className="py-2.5 px-4 align-middle">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar className="size-7 border border-primary/20 shrink-0">
                        <AvatarImage
                          src={teacherTrack.teacher.avatarUrl || undefined}
                        />
                        <AvatarFallback className="text-[10px] font-bold bg-primary/10 text-primary">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-semibold text-foreground truncate max-w-[160px]">
                            {teacherTrack.teacher.name}
                          </p>
                          {teacherTrack.term && (
                            <Badge
                              variant="outline"
                              className="text-[9px] px-1.5 py-0 font-medium text-muted-foreground border-border"
                            >
                              {teacherTrack.term}
                            </Badge>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground truncate max-w-[160px]">
                          {teacherTrack.teacher.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  {/* Dual Progress Bar */}
                  <TableCell className="py-2.5 px-4 align-middle">
                    <div className="space-y-1.5 max-w-sm">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">
                          {teacherTrack.encodedCount}{" "}
                          <span className="text-muted-foreground font-normal text-[11px]">
                            / {teacherTrack.targetCount}
                          </span>
                        </span>
                        <span className="text-[11px] font-semibold text-foreground font-mono">
                          {teacherTrack.progressPercentage}%
                        </span>
                      </div>
                      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted/60 flex">
                        <div
                          style={{ width: `${approvedPct}%` }}
                          className="h-full bg-emerald-500"
                          title={`${approvedCount} Approved (${approvedPct}%)`}
                        />
                        <div
                          style={{ width: `${inReviewPct}%` }}
                          className="h-full bg-sky-400"
                          title={`${inReviewCount} In Review (${inReviewPct}%)`}
                        />
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          {approvedCount} Approved
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-sky-400" />
                          {inReviewCount} In Review
                        </span>
                        {teacherTrack.breakdown?.pendingRevision > 0 && (
                          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <span className="size-1.5 rounded-full bg-amber-500" />
                            {teacherTrack.breakdown.pendingRevision} Needs Fix
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  {/* Status Badge */}
                  <TableCell className="py-2.5 px-4 align-middle whitespace-nowrap">
                    {getStatusBadge(teacherTrack.status)}
                  </TableCell>

                  {/* Deadline */}
                  <TableCell className="py-2.5 px-4 align-middle whitespace-nowrap text-xs">
                    <div className="flex items-center gap-1">
                      <Calendar className="size-3.5 text-muted-foreground/70" />
                      <span
                        className={cn(
                          "font-medium",
                          teacherTrack.isPastDeadline
                            ? "text-destructive font-semibold"
                            : "text-muted-foreground"
                        )}
                      >
                        {formatDate(teacherTrack.deadline)}
                      </span>
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="py-2.5 px-4 align-middle text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          navigate(
                            `/question-bank/review-questions?subjectId=${teacherTrack.subject.id}&authorId=${teacherTrack.teacher.id}`
                          )
                        }
                        className="h-7 text-xs px-2 gap-1 font-medium cursor-pointer rounded-md hover:bg-muted"
                        title={`Review questions submitted by ${teacherTrack.teacher.name}`}
                      >
                        <FileCheck className="size-3 text-primary" />
                        <span>Review</span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onExtendDeadlineClick?.(teacherTrack)}
                        className="h-7 text-xs px-2 gap-1 font-medium text-muted-foreground hover:text-foreground cursor-pointer rounded-md"
                        title={`Extend deadline for ${teacherTrack.teacher.name}`}
                      >
                        <CalendarPlus className="size-3" />
                        <span>Extend</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Sub-table Pagination Footer */}
      {teachers.length > pageSize && (
        <DataTablePagination
          currentPage={validCurrentPage}
          totalPages={totalPages}
          totalItems={teachers.length}
          pageSize={pageSize}
          pageSizeOptions={[5, 10, 20]}
          onPageSizeChange={handlePageSizeChange}
          hasNextPage={validCurrentPage < totalPages}
          hasPreviousPage={validCurrentPage > 1}
          onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          onPrevious={() => setCurrentPage((p) => Math.max(1, p - 1))}
          onPageSelect={(p) => setCurrentPage(p)}
          itemLabel="handlers"
          variant="table-footer"
        />
      )}
    </div>
  );
}

export interface SubjectEncodingTableProps {
  items: SubjectTrackItem[];
  isLoading?: boolean;
  onSetSubjectQuotaClick?: (subject: SubjectTrackItem) => void;
  onNudgeSubjectClick?: (subject: SubjectTrackItem) => void;
  pagination?: React.ReactNode;
  selectedSubject?: string;
  onSubjectChange?: (val: string) => void;
  subjects?: { id: string; name: string }[];
  selectedStatus?: string;
  onStatusChange?: (val: string) => void;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  expandedSubjectIds: Set<string>;
  onToggleExpand: (id: string) => void;
}

export function SubjectEncodingTable({
  items,
  isLoading,
  onSetSubjectQuotaClick,
  onNudgeSubjectClick,
  pagination,
  selectedSubject,
  onSubjectChange,
  subjects,
  selectedStatus,
  onStatusChange,
  onResetFilters,
  hasActiveFilters = false,
  expandedSubjectIds,
  onToggleExpand,
}: SubjectEncodingTableProps) {
  const navigate = useNavigate();
  const [assignFacultySubject, setAssignFacultySubject] =
    useState<SubjectTrackItem | null>(null);
  const [extendTeacherItem, setExtendTeacherItem] =
    useState<FacultyTrackItem | null>(null);

  return (
    <Frame variant="default" className="w-full p-0 rounded-none border-none font-sans">
      <FramePanel className="p-0">
        {!isLoading && items.length === 0 ? (
          <EncodingTableEmpty
            onResetFilters={onResetFilters}
            hasActiveFilters={hasActiveFilters}
          />
        ) : (
          <div className="overflow-x-auto w-full">
            <Table className="w-full text-left text-xs">
              <TableHeader className="bg-muted/40">
                <TableRow className="border-b border-foreground/10 hover:bg-transparent">
                  <TableHead className="w-10 px-4 py-2 text-center select-none" />
                  <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                    Subject
                  </TableHead>
                  <TableHead className="hidden sm:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                    Assigned Faculty
                  </TableHead>
                  <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none min-w-[190px]">
                    Total Quota Progress
                  </TableHead>
                  <TableHead className="hidden md:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                    Quality Breakdown
                  </TableHead>
                  <TableHead className="hidden sm:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                    Status
                  </TableHead>
                  <TableHead className="hidden lg:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                    Earliest Deadline
                  </TableHead>
                  <TableHead className="py-2 px-4 text-right text-xs font-semibold text-muted-foreground select-none w-16">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-foreground/10">
                {isLoading ? (
                  <EncodingTableSkeleton rowCount={5} />
                ) : (
                  items.map((item) => {
                    const IconComp = getCategoryIcon(
                      item.subject.icon,
                      item.subject.name
                    );
                    const isExpanded = expandedSubjectIds.has(item.id);
                    const hasTeachers = item.assignedTeachers.length > 0;

                    return (
                      <React.Fragment key={item.id}>
                        {/* Main Subject Row */}
                        <TableRow
                          className={cn(
                            "hover:bg-muted/40 transition-colors group border-b border-foreground/10",
                            isExpanded && "bg-muted/20"
                          )}
                        >
                          {/* Accordion Expand Chevron */}
                          <TableCell className="w-10 px-4 py-2.5 text-center align-middle">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => onToggleExpand(item.id)}
                              className="size-7 p-0 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                              aria-label={
                                isExpanded
                                  ? `Collapse details for ${item.subject.name}`
                                  : `Expand details for ${item.subject.name}`
                              }
                            >
                              {isExpanded ? (
                                <ChevronDown className="size-4 text-primary" />
                              ) : (
                                <ChevronRight className="size-4 group-hover:text-primary transition-colors" />
                              )}
                            </Button>
                          </TableCell>

                          {/* Subject Name & Domain */}
                          <TableCell className="py-2.5 px-4 align-middle">
                            <div
                              className="flex items-center gap-3 cursor-pointer select-none"
                              onClick={() => onToggleExpand(item.id)}
                            >
                              <div className="size-8 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold shrink-0">
                                <IconComp size={15} />
                              </div>
                              <div className="min-w-0">
                                <span className="font-semibold text-foreground hover:text-primary transition-colors text-xs block truncate max-w-[200px] sm:max-w-[240px]">
                                  {item.subject.name}
                                </span>
                                <span className="text-[10px] text-muted-foreground block truncate">
                                  Licensure Subject Domain
                                </span>
                              </div>
                            </div>
                          </TableCell>

                          {/* Assigned Faculty Avatar Stack */}
                          <TableCell className="hidden sm:table-cell py-2.5 px-4 align-middle">
                            <div className="flex items-center gap-2">
                              {hasTeachers ? (
                                <div className="flex -space-x-2 overflow-hidden shrink-0">
                                  {item.assignedTeachers.slice(0, 3).map((t) => {
                                    const initials = t.teacher.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .slice(0, 2)
                                      .join("")
                                      .toUpperCase();
                                    return (
                                      <Avatar
                                        key={t.teacher.id}
                                        className="size-6 border-2 border-background ring-1 ring-border/50"
                                      >
                                        <AvatarImage
                                          src={t.teacher.avatarUrl || undefined}
                                        />
                                        <AvatarFallback className="text-[9px] font-bold bg-primary/10 text-primary">
                                          {initials}
                                        </AvatarFallback>
                                      </Avatar>
                                    );
                                  })}
                                </div>
                              ) : null}
                              <Badge
                                variant="secondary"
                                className="text-[10px] font-semibold px-2 py-0.5 gap-1 shrink-0"
                              >
                                <Users className="size-3 text-muted-foreground" />
                                <span>
                                  {item.teacherCount}{" "}
                                  {item.teacherCount === 1 ? "Teacher" : "Teachers"}
                                </span>
                              </Badge>
                            </div>
                          </TableCell>

                          {/* Quota Progress */}
                          <TableCell className="py-2.5 px-4 align-middle min-w-[190px]">
                            <div className="space-y-1.5 max-w-[220px]">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-foreground">
                                  {item.encodedCount}{" "}
                                  <span className="text-muted-foreground font-normal text-[11px]">
                                    / {item.targetCount}
                                  </span>
                                </span>
                                <span className="text-[11px] font-semibold text-foreground font-mono">
                                  {item.progressPercentage}%
                                </span>
                              </div>
                              <Progress
                                value={item.progressPercentage}
                                className={cn(
                                  "h-1.5 bg-muted/60",
                                  item.status === "COMPLETED"
                                    ? "[&>div]:bg-emerald-500"
                                    : item.status === "OVERDUE"
                                    ? "[&>div]:bg-rose-500"
                                    : item.status === "IN_PROGRESS"
                                    ? "[&>div]:bg-amber-500"
                                    : "[&>div]:bg-slate-400"
                                )}
                              />
                              <p className="text-[10px] text-muted-foreground">
                                {item.remainingCount > 0
                                  ? `${item.remainingCount} questions remaining`
                                  : "Curriculum quota reached"}
                              </p>
                            </div>
                          </TableCell>

                          {/* Quality Breakdown */}
                          <TableCell className="hidden md:table-cell py-2.5 px-4 align-middle">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge
                                variant="success-light"
                                className="tabular-nums font-mono text-[10px] font-semibold"
                              >
                                {item.breakdown.approved} Approved
                              </Badge>
                              <Badge
                                variant="secondary"
                                className="tabular-nums font-mono text-[10px] font-semibold"
                              >
                                {item.breakdown.pendingReview} In Review
                              </Badge>
                              {item.breakdown.pendingRevision > 0 && (
                                <Badge
                                  variant="warning-light"
                                  className="tabular-nums font-mono text-[10px] font-semibold"
                                >
                                  {item.breakdown.pendingRevision} Needs Fix
                                </Badge>
                              )}
                            </div>
                          </TableCell>

                          {/* Status */}
                          <TableCell className="hidden sm:table-cell py-2.5 px-4 align-middle">
                            {getStatusBadge(item.status)}
                          </TableCell>

                          {/* Earliest Deadline */}
                          <TableCell className="hidden lg:table-cell py-2.5 px-4 align-middle text-muted-foreground whitespace-nowrap">
                            <div className="flex items-center gap-1.5 text-xs">
                              <Calendar className="size-3.5 text-muted-foreground/70" />
                              <span>{formatDate(item.earliestDeadline)}</span>
                            </div>
                          </TableCell>

                          {/* Actions */}
                          <TableCell className="py-2.5 px-4 text-right align-middle whitespace-nowrap">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="size-7 text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                                  title="Subject actions"
                                  aria-label={`Actions for ${item.subject.name}`}
                                >
                                  <MoreHorizontal className="size-4" aria-hidden="true" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48 font-sans text-xs">
                                <DropdownMenuItem
                                  className="gap-2 cursor-pointer text-xs font-medium"
                                  onClick={() => onSetSubjectQuotaClick?.(item)}
                                >
                                  <Sliders className="size-3.5 text-primary" />
                                  <span>Set Quota</span>
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  className="gap-2 cursor-pointer text-xs font-medium text-amber-600 dark:text-amber-400 focus:text-amber-600"
                                  onClick={() => onNudgeSubjectClick?.(item)}
                                  disabled={
                                    item.status === "COMPLETED" ||
                                    item.teacherCount === 0
                                  }
                                >
                                  <Bell className="size-3.5 text-amber-500" />
                                  <span>Nudge Handlers</span>
                                  {item.teacherCount === 0 && (
                                    <span className="ml-auto text-[10px] text-muted-foreground">
                                      No handlers
                                    </span>
                                  )}
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  className="gap-2 cursor-pointer text-xs font-medium"
                                  onClick={() => navigate(`/subject-management/${item.id}`)}
                                >
                                  <ExternalLink className="size-3.5 text-muted-foreground" />
                                  <span>View Subject Details</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>

                        {/* Expandable Teachers Breakdown */}
                        {isExpanded && (
                          <TableRow className="bg-muted/15 border-b border-foreground/10">
                            <TableCell colSpan={8} className="p-3 sm:px-8">
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                    <Users className="size-3.5 text-primary" />
                                    <span>Faculty Handlers for {item.subject.name}</span>
                                  </h4>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setAssignFacultySubject(item)}
                                    className="h-7 text-xs px-2.5 gap-1 font-semibold text-primary border-primary/30 hover:bg-primary/10 cursor-pointer rounded-md"
                                    title={`Manage teachers for ${item.subject.name}`}
                                  >
                                    <UserPlus className="size-3" />
                                    <span>Manage Faculty</span>
                                  </Button>
                                </div>

                                {hasTeachers ? (
                                  <SubjectTeachersSubTable
                                    teachers={item.assignedTeachers}
                                    onExtendDeadlineClick={(teacher) =>
                                      setExtendTeacherItem(teacher)
                                    }
                                  />
                                ) : (
                                  <div className="p-5 rounded-md border border-dashed border-border bg-card text-center space-y-2">
                                    <p className="text-xs text-muted-foreground">
                                      No faculty members are currently assigned to {item.subject.name}.
                                    </p>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setAssignFacultySubject(item)}
                                      className="text-xs gap-1.5 font-semibold text-primary border-primary/30 hover:bg-primary/10 cursor-pointer rounded-md"
                                    >
                                      <UserPlus className="size-3.5" />
                                      <span>Assign Teachers</span>
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Integrated Pagination Footer */}
        {pagination}
      </FramePanel>

      {/* Modals */}
      {assignFacultySubject && (
        <AssignFacultyModal
          isOpen={!!assignFacultySubject}
          onClose={() => setAssignFacultySubject(null)}
          categoryId={assignFacultySubject.id}
          categoryName={assignFacultySubject.subject.name}
          currentHandlerIds={assignFacultySubject.assignedTeachers.map(
            (t) => t.teacher.id
          )}
        />
      )}

      {extendTeacherItem && (
        <ExtendDeadlineModal
          isOpen={!!extendTeacherItem}
          onClose={() => setExtendTeacherItem(null)}
          item={extendTeacherItem}
        />
      )}
    </Frame>
  );
}

export default SubjectEncodingTable;

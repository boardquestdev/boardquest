import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import useRoleFlags from "@/hooks/useRoleFlags";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  X,
  RotateCcw,
  Mail,
  CheckCircle2,
  Clock,
  MoreHorizontal,
  Copy,
  GraduationCap,
  AlertCircle,
  Eye,
} from "lucide-react";
import { showFeedback } from "@/components/modal";
import { DataTablePagination } from "@/components/custom/pagination";
import EmailStudentModal from "./EmailStudentModal";
import { GuidanceStudentSheet } from "./GuidanceStudentSheet";
import { cn } from "@/lib/utils";
import { getStudentInitials } from "@/utils/studentUtils";

const ITEMS_PER_PAGE = 10;

const getInitials = (name?: string): string =>
  getStudentInitials({ name });

export function GuidanceAssignmentsDesk() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  const { currentUser } = useRoleFlags();
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [filterAdvisee, setFilterAdvisee] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(ITEMS_PER_PAGE);
  const [selectedAssignmentForEmail, setSelectedAssignmentForEmail] =
    useState<any>(null);
  const [selectedAssignmentForSheet, setSelectedAssignmentForSheet] =
    useState<any>(null);

  // Reset pagination on filter or search term change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, filterAdvisee, search]);

  const {
    data: assignments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["guidanceAssignments", filterStatus, filterAdvisee, search],
    queryFn: async () => {
      const res = await axiosPrivate.get("/guidance", {
        params: {
          status: filterStatus !== "ALL" ? filterStatus : undefined,
          search: search.trim() || undefined,
          advisorId:
            filterAdvisee === "MY_ADVISEES" && currentUser?.id
              ? currentUser.id
              : undefined,
          notAdvisorId:
            filterAdvisee === "NOT_MY_ADVISEES" && currentUser?.id
              ? currentUser.id
              : undefined,
        },
      });
      return res.data?.data?.assignments || [];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      resolutionNotes,
    }: {
      id: string;
      status: string;
      resolutionNotes?: string;
    }) => {
      const res = await axiosPrivate.put(`/guidance/${id}`, {
        status,
        resolutionNotes,
      });
      return res.data;
    },
    onSuccess: (_, variables) => {
      showFeedback.success("Guidance case status updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["guidanceAssignments"] });
      queryClient.invalidateQueries({ queryKey: ["failingStudents"] });
      setSelectedAssignmentForSheet((prev: any) =>
        prev && prev.id === variables.id
          ? {
              ...prev,
              status: variables.status,
              resolutionNotes: variables.resolutionNotes || prev.resolutionNotes,
            }
          : prev
      );
    },
    onError: (err: any) => {
      showFeedback.error(
        err?.response?.data?.message || "Failed to update guidance status."
      );
    },
  });

  const filteredAssignments = useMemo(() => {
    if (filterAdvisee === "MY_ADVISEES" && currentUser) {
      return assignments.filter(
        (a: any) =>
          a.advisorId === currentUser.id ||
          a.advisor?.id === currentUser.id ||
          (currentUser.email &&
            a.advisor?.email?.toLowerCase() === currentUser.email.toLowerCase())
      );
    }
    if (filterAdvisee === "NOT_MY_ADVISEES" && currentUser) {
      return assignments.filter(
        (a: any) =>
          a.advisorId !== currentUser.id &&
          a.advisor?.id !== currentUser.id &&
          (!currentUser.email ||
            a.advisor?.email?.toLowerCase() !== currentUser.email.toLowerCase())
      );
    }
    return assignments;
  }, [assignments, filterAdvisee, currentUser]);

  const totalItems = filteredAssignments.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const hasNextPage = currentPage < totalPages;
  const hasPreviousPage = currentPage > 1;

  const paginatedAssignments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAssignments.slice(start, start + pageSize);
  }, [filteredAssignments, currentPage, pageSize]);

  const handleNext = () => {
    if (hasNextPage) setCurrentPage((prev) => prev + 1);
  };

  const handlePrevious = () => {
    if (hasPreviousPage) setCurrentPage((prev) => prev - 1);
  };

  const handlePageSelect = (page: number) => {
    setCurrentPage(page);
  };

  const hasActiveFilters =
    search.trim() !== "" || filterStatus !== "ALL" || filterAdvisee !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setFilterStatus("ALL");
    setFilterAdvisee("ALL");
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-3 font-sans text-foreground w-full">
      {/* Directory Frame: Search/Filters Toolbar + Table + Pagination */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden shadow-2xs">
        {/* Dynamic Toolbar matching Users page */}
        <div
          role="toolbar"
          aria-label="Guidance cases toolbar"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] bg-card transition-colors"
        >
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {/* Search Input Group */}
            <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
              <InputGroupAddon align="inline-start">
                <Search
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder="Search student or advisor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="text-xs md:text-xs"
              />
              {search && (
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setSearch("")}
                    className="size-5 text-muted-foreground hover:text-foreground cursor-pointer p-0"
                    aria-label="Clear search"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>

            {/* Advisee Filter Dropdown */}
            <div className="w-[140px] sm:w-[155px]">
              <Select value={filterAdvisee} onValueChange={setFilterAdvisee}>
                <SelectTrigger size="sm" className="w-full text-xs cursor-pointer">
                  <SelectValue placeholder="All Students" />
                </SelectTrigger>
                <SelectContent align="start" position="popper" className="font-sans">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Students
                  </SelectItem>
                  <SelectItem value="MY_ADVISEES" className="text-xs cursor-pointer">
                    My Advisees
                  </SelectItem>
                  <SelectItem value="NOT_MY_ADVISEES" className="text-xs cursor-pointer">
                    Not My Advisee
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter Dropdown */}
            <div className="w-[140px] sm:w-[150px]">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger size="sm" className="w-full text-xs cursor-pointer">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent align="end" position="popper">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Statuses
                  </SelectItem>
                  <SelectItem value="PENDING" className="text-xs cursor-pointer">
                    Pending
                  </SelectItem>
                  <SelectItem value="IN_PROGRESS" className="text-xs cursor-pointer">
                    In Progress
                  </SelectItem>
                  <SelectItem value="RESOLVED" className="text-xs cursor-pointer">
                    Resolved
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Filters Button */}
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-md"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            )}
          </div>

          {/* Right side: total count badge */}
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="font-mono text-xs tabular-nums">
              {totalItems} {totalItems === 1 ? "case" : "cases"}
            </Badge>
          </div>
        </div>

        {/* Table inside Frame Panel */}
        <Frame variant="default" className="w-full p-0 rounded-none border-none">
          <FramePanel className="p-0">
            {isError ? (
              <div className="py-12 px-4">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <AlertCircle className="size-4 text-destructive" aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle className="text-xs font-semibold text-destructive">
                      Failed to Load Guidance Cases
                    </EmptyTitle>
                    <EmptyDescription className="text-xs">
                      {(error as any)?.message ||
                        "A network or server error occurred while loading assignments."}
                    </EmptyDescription>
                  </EmptyHeader>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => refetch()}
                    className="cursor-pointer text-xs mt-2 gap-1.5"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </Button>
                </Empty>
              </div>
            ) : !isLoading && totalItems === 0 ? (
              <div className="py-12 px-4">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <GraduationCap className="size-4" aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle className="text-xs font-semibold">
                      No Guidance Cases Found
                    </EmptyTitle>
                    <EmptyDescription className="text-xs">
                      No academic guidance assignments match your current search and filter criteria.
                    </EmptyDescription>
                  </EmptyHeader>
                  {hasActiveFilters && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      className="cursor-pointer text-xs mt-2"
                    >
                      Reset filters
                    </Button>
                  )}
                </Empty>
              </div>
            ) : (
              <div className="overflow-x-auto w-full">
                <Table className="w-full text-left text-xs">
                  <TableHeader className="bg-muted/40">
                    <TableRow className="hover:bg-transparent border-b border-foreground/10">
                      <TableHead className="h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none">
                        Student Profile
                      </TableHead>
                      <TableHead className="h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none hidden sm:table-cell">
                        Assigned Advisor
                      </TableHead>
                      <TableHead className="h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none hidden sm:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none hidden md:table-cell">
                        Assigned Date
                      </TableHead>
                      <TableHead className="h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-foreground/10">
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, idx) => (
                        <TableRow key={idx} className="hover:bg-transparent border-b border-foreground/10">
                          <TableCell className="py-2.5 px-4">
                            <div className="flex items-center gap-3">
                              <Skeleton className="size-8 rounded-full shrink-0" />
                              <div className="space-y-1.5 min-w-0">
                                <Skeleton className="h-3.5 w-32 rounded" />
                                <Skeleton className="h-2.5 w-44 rounded" />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell py-2.5 px-4">
                            <div className="space-y-1.5 min-w-0">
                              <Skeleton className="h-3.5 w-28 rounded" />
                              <Skeleton className="h-2.5 w-36 rounded" />
                            </div>
                          </TableCell>
                          <TableCell className="hidden sm:table-cell py-2.5 px-4">
                            <Skeleton className="h-5 w-20 rounded-full" />
                          </TableCell>
                          <TableCell className="hidden md:table-cell py-2.5 px-4">
                            <Skeleton className="h-3.5 w-20 rounded" />
                          </TableCell>
                          <TableCell className="py-2.5 px-4 text-right">
                            <div className="flex items-center justify-end">
                              <Skeleton className="size-8 rounded-md" />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      paginatedAssignments.map((item: any) => (
                        <TableRow
                          key={item.id}
                          className="hover:bg-muted/40 transition-colors group border-b border-foreground/10"
                        >
                          {/* Student Profile */}
                          <TableCell
                            className="py-2.5 px-4 text-xs cursor-pointer group/student select-none"
                            onClick={() => setSelectedAssignmentForSheet(item)}
                            title="Click to view student guidance case details"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar className="size-8 rounded-full border border-border/60 shrink-0 group-hover/student:border-primary/50 transition-colors">
                                <AvatarImage
                                   src={item.student?.avatarUrl}
                                   alt={item.student?.name}
                                />
                                <AvatarFallback className="text-xs font-semibold bg-muted text-muted-foreground group-hover/student:text-foreground transition-colors">
                                  {getInitials(item.student?.name || "Student")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-foreground group-hover/student:text-primary transition-colors truncate">
                                  {item.student?.name || "Student"}
                                </span>
                                <span className="text-xs text-muted-foreground truncate">
                                  {item.student?.email || "No email"}
                                </span>
                              </div>
                            </div>
                          </TableCell>

                          {/* Assigned Advisor */}
                          <TableCell className="hidden sm:table-cell py-2.5 px-4 text-xs">
                            <div className="flex flex-col min-w-0">
                              <span className="font-medium text-foreground truncate">
                                {item.advisor?.name || "Unassigned"}
                              </span>
                              <span className="text-xs text-muted-foreground truncate">
                                {item.advisor
                                  ? `${item.advisor.role || "Faculty"}${item.advisor.email ? ` • ${item.advisor.email}` : ""}`
                                  : "Advisor account removed"}
                              </span>
                            </div>
                          </TableCell>

                          {/* Status Dropdown */}
                          <TableCell
                            className="hidden sm:table-cell py-2.5 px-4 text-xs"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Select
                              value={item.status}
                              onValueChange={(newStatus) => {
                                if (newStatus === item.status) return;
                                updateMutation.mutate({
                                  id: item.id,
                                  status: newStatus,
                                  resolutionNotes:
                                    newStatus === "RESOLVED"
                                      ? "Guidance completed successfully."
                                      : undefined,
                                });
                              }}
                              disabled={updateMutation.isPending}
                            >
                              <SelectTrigger
                                size="sm"
                                className={cn(
                                  "w-[124px] h-7 text-xs font-semibold cursor-pointer border rounded-md gap-1.5 px-2 transition-colors",
                                  item.status === "RESOLVED" &&
                                    "bg-success/10 text-success border-success/30 hover:bg-success/15",
                                  item.status === "IN_PROGRESS" &&
                                    "bg-info/10 text-info border-info/30 hover:bg-info/15",
                                  item.status === "PENDING" &&
                                    "bg-warning/10 text-warning-foreground border-warning/30 hover:bg-warning/15"
                                )}
                              >
                                <SelectValue>
                                  <span className="truncate">
                                    {item.status === "RESOLVED"
                                      ? "Resolved"
                                      : item.status === "IN_PROGRESS"
                                      ? "In Progress"
                                      : "Pending"}
                                  </span>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent align="start" position="popper" className="z-[70] text-xs">
                                <SelectItem value="PENDING" className="text-xs cursor-pointer">
                                  <div className="flex items-center gap-1.5">
                                    <span className="size-1.5 rounded-full bg-warning shrink-0" />
                                    <span>Pending</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="IN_PROGRESS" className="text-xs cursor-pointer">
                                  <div className="flex items-center gap-1.5">
                                    <span className="size-1.5 rounded-full bg-info shrink-0" />
                                    <span>In Progress</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="RESOLVED" className="text-xs cursor-pointer text-success focus:text-success">
                                  <div className="flex items-center gap-1.5">
                                    <span className="size-1.5 rounded-full bg-success shrink-0" />
                                    <span>Resolved</span>
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>

                          {/* Assigned Date */}
                          <TableCell className="hidden md:table-cell py-2.5 px-4 text-xs text-muted-foreground font-mono tabular-nums">
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </TableCell>

                          {/* Actions */}
                          <TableCell className="py-2.5 px-4 text-right">
                            <div className="flex items-center justify-end">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                                    aria-label={`Options for ${item.student?.name || "student"}`}
                                  >
                                    <MoreHorizontal
                                      className="size-3.5"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                  align="end"
                                  className="w-48 text-xs font-sans"
                                >
                                  <DropdownMenuItem
                                    onClick={() => setSelectedAssignmentForSheet(item)}
                                    className="gap-2 text-xs cursor-pointer"
                                  >
                                    <Eye
                                      className="size-3.5 text-muted-foreground"
                                      aria-hidden="true"
                                    />
                                    <span>View case sheet</span>
                                  </DropdownMenuItem>

                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    onClick={() => setSelectedAssignmentForEmail(item)}
                                    className="gap-2 text-xs cursor-pointer"
                                  >
                                    <Mail
                                      className="size-3.5 text-muted-foreground"
                                      aria-hidden="true"
                                    />
                                    <span>Send email outreach</span>
                                  </DropdownMenuItem>

                                  {item.status !== "RESOLVED" && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onClick={() =>
                                          updateMutation.mutate({
                                            id: item.id,
                                            status: "RESOLVED",
                                            resolutionNotes:
                                              "Guidance completed successfully.",
                                          })
                                        }
                                        disabled={updateMutation.isPending}
                                        className="gap-2 text-xs cursor-pointer text-success focus:text-success"
                                      >
                                        <CheckCircle2
                                          className="size-3.5 text-success"
                                          aria-hidden="true"
                                        />
                                        <span>Mark as resolved</span>
                                      </DropdownMenuItem>
                                    </>
                                  )}

                                  {item.status === "PENDING" && (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        updateMutation.mutate({
                                          id: item.id,
                                          status: "IN_PROGRESS",
                                        })
                                      }
                                      disabled={updateMutation.isPending}
                                      className="gap-2 text-xs cursor-pointer"
                                    >
                                      <Clock
                                        className="size-3.5 text-muted-foreground"
                                        aria-hidden="true"
                                      />
                                      <span>Start progress</span>
                                    </DropdownMenuItem>
                                  )}

                                  {item.student?.email && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onClick={() => {
                                          navigator.clipboard.writeText(
                                            item.student.email
                                          );
                                          showFeedback.success(
                                            "Email copied to clipboard!"
                                          );
                                        }}
                                        className="gap-2 text-xs cursor-pointer"
                                      >
                                        <Copy
                                          className="size-3.5 text-muted-foreground"
                                          aria-hidden="true"
                                        />
                                        <span>Copy student email</span>
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Integrated Pagination Footer */}
            {!isLoading && !isError && totalItems > 0 && (
              <DataTablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                pageSizeOptions={[10, 20, 30, 50]}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
                hasNextPage={hasNextPage}
                hasPreviousPage={hasPreviousPage}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onPageSelect={handlePageSelect}
                itemLabel="guidance cases"
                variant="table-footer"
              />
            )}
          </FramePanel>
        </Frame>
      </div>

      {/* Guidance Case Detail Sheet */}
      <GuidanceStudentSheet
        assignment={selectedAssignmentForSheet}
        isOpen={!!selectedAssignmentForSheet}
        onClose={() => setSelectedAssignmentForSheet(null)}
        onSendEmail={(assignment) => {
          setSelectedAssignmentForSheet(null);
          setSelectedAssignmentForEmail(assignment);
        }}
        onUpdateStatus={(id, status, notes) => {
          updateMutation.mutate({ id, status, resolutionNotes: notes });
        }}
        isUpdatingStatus={updateMutation.isPending}
      />

      {/* Email Student Outreach Modal */}
      {selectedAssignmentForEmail && (
        <EmailStudentModal
          isOpen={!!selectedAssignmentForEmail}
          onClose={() => setSelectedAssignmentForEmail(null)}
          student={selectedAssignmentForEmail.student}
          guidanceId={selectedAssignmentForEmail.id}
          defaultSubjectCategory={selectedAssignmentForEmail.subjectCategory}
        />
      )}
    </div>
  );
}

export default GuidanceAssignmentsDesk;

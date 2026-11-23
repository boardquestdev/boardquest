import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  GraduationCap,
  UserCheck,
  Users,
  AlertTriangle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { showFeedback } from "@/components/modal";
import { useStudents } from "@/features/students";
import useRoleFlags from "@/hooks/useRoleFlags";
import StudentHeader from "../components/StudentHeader";
import StudentTable from "../components/StudentTable";
import StudentSearchFiltersBar from "../components/StudentSearchFiltersBar";
import GuidanceAssignmentsDesk from "../components/GuidanceAssignmentsDesk";
import AssignGuidanceModal from "../components/AssignGuidanceModal";
import EmailStudentModal from "../components/EmailStudentModal";
import AddStudentDialog from "../components/AddStudentDialog";
import { DataTablePagination } from "@/components/custom/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/reui/badge";
import { cn } from "@/lib/utils";

const ITEMS_PER_PAGE = 25;

export default function StudentManagement({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const { isTeacher, isAdminOrSuperAdmin, isTeamLead, currentUser } = useRoleFlags();
  const canAssignGuidance = isAdminOrSuperAdmin || isTeamLead;

  type StudentTab =
    | "ALL"
    | "MY_ADVISEES"
    | "FAILING"
    | "BEHIND"
    | "DORMANT"
    | "GUIDANCE";

  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get("tab")?.toUpperCase();
  const initialTab: StudentTab =
    urlTab && ["ALL", "MY_ADVISEES", "FAILING", "BEHIND", "DORMANT", "GUIDANCE"].includes(urlTab)
      ? (urlTab as StudentTab)
      : "ALL";

  const [activeTab, setActiveTab] = useState<StudentTab>(initialTab);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPaceStatus, setSelectedPaceStatus] = useState<string>(
    initialTab === "BEHIND" ? "BEHIND" : "ALL"
  );
  const [selectedEngagement, setSelectedEngagement] = useState<string>(
    initialTab === "DORMANT" ? "DORMANT" : "ALL"
  );
  const [selectedAcademicStanding, setSelectedAcademicStanding] = useState<string>("ALL");
  const [filterMyAdviseesOnly, setFilterMyAdviseesOnly] = useState<boolean>(false);
  const [selectedStudentForGuidance, setSelectedStudentForGuidance] =
    useState<any>(null);
  const [selectedStudentsForGuidance, setSelectedStudentsForGuidance] =
    useState<any[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [isGuidanceModalOpen, setIsGuidanceModalOpen] = useState(false);
  const [emailTargetStudent, setEmailTargetStudent] = useState<any>(null);
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

  // Auto-open add student modal if requested via URL query params
  useEffect(() => {
    if (
      searchParams.get("create") === "true" ||
      searchParams.get("add") === "true" ||
      searchParams.get("enroll") === "true"
    ) {
      setIsAddStudentModalOpen(true);
    }
  }, [searchParams]);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(ITEMS_PER_PAGE);
  const [sortBy, setSortBy] = useState<string | undefined>("academicStanding");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const skip = (currentPage - 1) * pageSize;

  const handleSort = (column: string, order?: "asc" | "desc") => {
    if (!order) {
      setSortBy(undefined);
      setSortOrder("desc");
    } else {
      setSortBy(column);
      setSortOrder(order);
    }
    setCurrentPage(1);
  };

  const { data, isLoading } = useStudents({
    search: searchTerm,
    paceStatus: selectedPaceStatus,
    engagement: selectedEngagement,
    academicStanding: selectedAcademicStanding,
    advisorId: filterMyAdviseesOnly && currentUser?.id ? currentUser.id : undefined,
    sortBy,
    sortOrder,
    skip,
    take: pageSize,
  });

  const studentsList = data?.students || [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasNextPage = currentPage < totalPages;

  const resetPagination = () => {
    setCurrentPage(1);
    setSelectedStudentIds([]);
  };

  const handleNext = () => {
    if (hasNextPage) setCurrentPage((p) => p + 1);
  };

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handlePageSelect = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const isStudentAssignable = (s: any) => {
    const active =
      s.activeGuidance ||
      (s.guidanceAssignments || []).find(
        (g: any) =>
          String(g.status).toUpperCase() === "PENDING" ||
          String(g.status).toUpperCase() === "IN_PROGRESS"
      );
    return !active;
  };

  const assignableStudents = studentsList.filter(isStudentAssignable);

  const isAllSelected =
    assignableStudents.length > 0 &&
    assignableStudents.every((s) => selectedStudentIds.includes(s.id));

  const handleToggleSelect = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const pageIds = assignableStudents.map((s) => s.id);
      setSelectedStudentIds((prev) =>
        prev.filter((id) => !pageIds.includes(id))
      );
    } else {
      const pageIds = assignableStudents.map((s) => s.id);
      setSelectedStudentIds((prev) =>
        Array.from(new Set([...prev, ...pageIds]))
      );
    }
  };

  const handleOpenBulkAssignGuidance = () => {
    const targets = assignableStudents.filter((s) =>
      selectedStudentIds.includes(s.id)
    );
    if (targets.length === 0) {
      showFeedback.error("Please select at least one student to assign guidance.");
      return;
    }
    setSelectedStudentsForGuidance(targets);
    setSelectedStudentForGuidance(null);
    setIsGuidanceModalOpen(true);
  };

  const handleOpenAssignGuidance = (student: any) => {
    setSelectedStudentForGuidance(student);
    setSelectedStudentsForGuidance([]);
    setIsGuidanceModalOpen(true);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedPaceStatus("ALL");
    setSelectedEngagement("ALL");
    setSelectedAcademicStanding("ALL");
    setFilterMyAdviseesOnly(false);
    setSelectedStudentIds([]);
    setActiveTab("ALL");
    resetPagination();
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedPaceStatus !== "ALL" ||
    selectedEngagement !== "ALL" ||
    selectedAcademicStanding !== "ALL" ||
    filterMyAdviseesOnly;

  const handleTabChange = (tabId: string) => {
    const tab = tabId as StudentTab;
    setActiveTab(tab);
    if (tab === "GUIDANCE") {
      return;
    }
    if (tab === "ALL") {
      setSelectedAcademicStanding("ALL");
      setSelectedPaceStatus("ALL");
      setSelectedEngagement("ALL");
      setFilterMyAdviseesOnly(false);
    } else if (tab === "MY_ADVISEES") {
      setSelectedAcademicStanding("ALL");
      setSelectedPaceStatus("ALL");
      setSelectedEngagement("ALL");
      setFilterMyAdviseesOnly(true);
    } else if (tab === "FAILING") {
      setSelectedAcademicStanding("FAILING");
      setSelectedPaceStatus("ALL");
      setSelectedEngagement("ALL");
      setFilterMyAdviseesOnly(false);
    } else if (tab === "BEHIND") {
      setSelectedPaceStatus("BEHIND");
      setSelectedAcademicStanding("ALL");
      setSelectedEngagement("ALL");
      setFilterMyAdviseesOnly(false);
    } else if (tab === "DORMANT") {
      setSelectedEngagement("DORMANT");
      setSelectedAcademicStanding("ALL");
      setSelectedPaceStatus("ALL");
      setFilterMyAdviseesOnly(false);
    }
    resetPagination();
  };

  const activeTabId: string =
    activeTab === "GUIDANCE"
      ? "GUIDANCE"
      : filterMyAdviseesOnly
        ? "MY_ADVISEES"
        : selectedAcademicStanding === "FAILING" &&
            selectedPaceStatus === "ALL" &&
            selectedEngagement === "ALL"
          ? "FAILING"
          : selectedPaceStatus === "BEHIND" &&
              selectedAcademicStanding === "ALL" &&
              selectedEngagement === "ALL"
            ? "BEHIND"
            : selectedEngagement === "DORMANT" &&
                selectedAcademicStanding === "ALL" &&
                selectedPaceStatus === "ALL"
              ? "DORMANT"
              : selectedAcademicStanding === "ALL" &&
                  selectedPaceStatus === "ALL" &&
                  selectedEngagement === "ALL" &&
                  !filterMyAdviseesOnly
                ? "ALL"
                : activeTab;

  return (
    <div
      className={cn(
        "flex flex-col gap-6 w-full min-h-full font-sans bg-background text-foreground pb-12",
        embedded ? "p-0 pb-6" : "p-4 md:p-6"
      )}
    >
      {/* Page Header */}
      <StudentHeader
        canAddStudent={true}
        onAddStudentClick={() => setIsAddStudentModalOpen(true)}
        embedded={embedded}
        totalCount={total}
        title={
          filterMyAdviseesOnly
            ? "My Advisees"
            : "Student Directory & Advising"
        }
        description={
          filterMyAdviseesOnly
            ? "View and monitor the students assigned to you for academic guidance and mentoring."
            : isTeacher
            ? "View and monitor all enrolled students, academic standing, and game progress."
            : "Manage enrolled students, academic standing, and guidance advising."
        }
        currentStanding={selectedAcademicStanding}
        currentPace={selectedPaceStatus}
        currentEngagement={selectedEngagement}
      />

      {/* Directory Management Surface: Line Tabs + Unified DataGrid Frame */}
      <div className="flex flex-col gap-3">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between">
          <Tabs
            value={activeTabId}
            onValueChange={handleTabChange}
          >
            <TabsList variant="line" className="h-9">
              <TabsTrigger
                value="ALL"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <GraduationCap className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>All Students</span>
                <Badge variant="secondary">
                  {total}
                </Badge>
              </TabsTrigger>
              {isTeacher && (
                <TabsTrigger
                  value="MY_ADVISEES"
                  className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Users className="size-3.5 stroke-[2]" aria-hidden="true" />
                  <span>My Advisees</span>
                  {activeTabId === "MY_ADVISEES" && (
                    <Badge variant="secondary">
                      {total}
                    </Badge>
                  )}
                </TabsTrigger>
              )}
              <TabsTrigger
                value="FAILING"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <AlertTriangle className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>At-Risk & Failing</span>
                {activeTabId === "FAILING" && (
                  <Badge variant="secondary">
                    {total}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="BEHIND"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Clock className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Behind Schedule</span>
                {activeTabId === "BEHIND" && (
                  <Badge variant="secondary">
                    {total}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="DORMANT"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <AlertCircle className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Dormant</span>
                {activeTabId === "DORMANT" && (
                  <Badge variant="secondary">
                    {total}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="GUIDANCE"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <UserCheck className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Academic Guidance Desk</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {activeTabId !== "GUIDANCE" ? (
          /* Unified DataGrid Frame */
          <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
            {/* Dynamic Search & Filters Toolbar */}
            <StudentSearchFiltersBar
              searchTerm={searchTerm}
              onSearchChange={(val) => {
                setSearchTerm(val);
                resetPagination();
              }}
              selectedAcademicStanding={selectedAcademicStanding}
              onAcademicStandingChange={(v) => {
                setSelectedAcademicStanding(v);
                resetPagination();
              }}
              selectedPaceStatus={selectedPaceStatus}
              onPaceStatusChange={(v) => {
                setSelectedPaceStatus(v);
                resetPagination();
              }}
              selectedEngagement={selectedEngagement}
              onEngagementChange={(v) => {
                setSelectedEngagement(v);
                resetPagination();
              }}
              onResetFilters={resetFilters}
              hasActiveFilters={hasActiveFilters}
              selectedCount={selectedStudentIds.length}
              onClearSelection={() => setSelectedStudentIds([])}
              onBulkAssignGuidance={handleOpenBulkAssignGuidance}
              canAssignGuidance={canAssignGuidance}
            />

            {/* Student Directory Table with Integrated Footer */}
            <StudentTable
              students={studentsList}
              isLoading={isLoading}
              onAssignGuidance={handleOpenAssignGuidance}
              onReachOut={(student) => setEmailTargetStudent(student)}
              selectedIds={selectedStudentIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
              isAllSelected={isAllSelected}
              canSelect={canAssignGuidance}
              emptyTitle={
                filterMyAdviseesOnly
                  ? "No Assigned Advisees"
                  : "No Enrolled Students Registered"
              }
              emptyDescription={
                filterMyAdviseesOnly
                  ? "You currently do not have any students assigned to you for academic guidance."
                  : "No students match the selected filter criteria."
              }
              onResetFilters={resetFilters}
              hasActiveFilters={hasActiveFilters}
              onAddStudentClick={() => setIsAddStudentModalOpen(true)}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              pagination={
                total > 0 && (
                  <DataTablePagination
                    currentPage={currentPage}
                    hasNextPage={hasNextPage}
                    hasPreviousPage={currentPage > 1}
                    onNext={handleNext}
                    onPrevious={handlePrevious}
                    onPageSelect={handlePageSelect}
                    totalPages={totalPages}
                    totalItems={total}
                    pageSize={pageSize}
                    pageSizeOptions={[10, 20, 30, 50]}
                    onPageSizeChange={(newSize) => {
                      setPageSize(newSize);
                      setCurrentPage(1);
                    }}
                    itemLabel="students"
                    variant="table-footer"
                  />
                )
              }
            />
          </div>
        ) : (
          <GuidanceAssignmentsDesk />
        )}
      </div>

      {/* Guidance Assignment Modal */}
      {(selectedStudentForGuidance || selectedStudentsForGuidance.length > 0) && (
        <AssignGuidanceModal
          isOpen={isGuidanceModalOpen}
          onClose={() => {
            setIsGuidanceModalOpen(false);
            setSelectedStudentForGuidance(null);
            setSelectedStudentsForGuidance([]);
          }}
          onSuccess={() => {
            setSelectedStudentIds([]);
          }}
          student={selectedStudentForGuidance}
          students={selectedStudentsForGuidance}
        />
      )}

      {/* Outreach Email Modal */}
      {emailTargetStudent && (
        <EmailStudentModal
          isOpen={!!emailTargetStudent}
          onClose={() => setEmailTargetStudent(null)}
          student={emailTargetStudent}
          defaultSubjectCategory={emailTargetStudent.failingSubjects?.[0]}
        />
      )}

      {/* Enroll New Students Modal Dialog */}
      <AddStudentDialog
        open={isAddStudentModalOpen}
        onClose={() => setIsAddStudentModalOpen(false)}
      />
    </div>
  );
}

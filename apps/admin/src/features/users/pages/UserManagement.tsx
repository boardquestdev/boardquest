import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Shield, Building2 } from "lucide-react";
import { showFeedback } from "@/components/modal";
import {
  getAllowedRolesToCreate,
  isAllowedToManageRole,
} from "@/features/users/utils/userUtils";
import { useUserDirectory } from "../api/useUserDirectory";
import UserHeader from "../components/UserHeader";
import UserDirectoryKpis from "../components/UserDirectoryKpis";
import UserTable from "../components/user-table";
import UserSearchFiltersBar from "../components/UserSearchFiltersBar";
import BulkToggleStatusDialog from "../components/BulkToggleStatusDialog";
import ViewUserSheet from "../components/ViewUserSheet";
import AddUserDialog from "../components/add-user-dialog";
import type { UserMember } from "@/features/users";
import ToggleUserStatusDialog, {
  type TargetMemberToToggle,
} from "../components/ToggleUserStatusDialog";
import { DataTablePagination } from "@/components/custom/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/reui/badge";

export default function UserManagement() {
  const {
    currentUserRole,
    currentUserId,
    activeTab,
    setActiveTab,
    isExternalTab,
    internalCount,
    externalCount,
    searchTerm,
    setSearchTerm,
    selectedRole,
    setSelectedRole,
    selectedStatus,
    setSelectedStatus,
    showRoleFilter,
    resetFilters,
    resetPaginationOnFilterChange,
    users,
    totalUsers,
    pageSize,
    setPageSize,
    isUsersLoading,
    currentPageIndex,
    hasNextPage,
    handleNext,
    handlePrevious,
    handlePageSelect,
  } = useUserDirectory();

  const [targetMemberToToggle, setTargetMemberToToggle] =
    useState<TargetMemberToToggle | null>(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  // ReUI Sheet Drawer for viewing user profile
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const activeViewingUserId =
    viewingUserId ?? searchParams.get("userId") ?? searchParams.get("viewUser");

  const handleCloseViewUser = () => {
    setViewingUserId(null);
    if (searchParams.has("userId") || searchParams.has("viewUser")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("userId");
      nextParams.delete("viewUser");
      setSearchParams(nextParams, { replace: true });
    }
  };

  // Open modal if navigation requested adding user via query params
  useEffect(() => {
    if (
      searchParams.get("addUser") === "true" ||
      searchParams.get("create") === "true" ||
      searchParams.get("import") === "true"
    ) {
      setIsAddUserModalOpen(true);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("addUser");
      nextParams.delete("create");
      nextParams.delete("import");
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Row selection state for bulk actions
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<"activate" | "deactivate" | null>(
    null
  );

  const canAddUser = getAllowedRolesToCreate(currentUserRole).length > 0;

  // Manageable users on current page
  const selectableUsers = users.filter(
    (u) =>
      u.id !== currentUserId &&
      isAllowedToManageRole(currentUserRole, u.role) &&
      u.employeeId !== "SA-0001"
  );

  const selectedUsersList = users.filter((u) => selectedUserIds.includes(u.id));

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedUserIds(selectableUsers.map((u) => u.id));
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleSelectUser = (userId: string, selected: boolean) => {
    setSelectedUserIds((prev) =>
      selected ? [...prev, userId] : prev.filter((id) => id !== userId)
    );
  };

  const handleTabChange = (tab: "internal" | "external") => {
    setSelectedUserIds([]);
    setActiveTab(tab);
  };

  const handleFilterReset = () => {
    setSelectedUserIds([]);
    resetFilters();
  };

  const handleOpenToggleConfirm = (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string
  ) => {
    if (id === currentUserId) {
      showFeedback.error("You cannot change your own account status.");
      return;
    }
    setTargetMemberToToggle({
      id,
      name,
      currentStatus,
      role,
      email,
    });
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground">
      {/* Page Header */}
      <UserHeader
        canAddUser={canAddUser}
        activeTab={activeTab}
        onAddUserClick={() => setIsAddUserModalOpen(true)}
      />

      {/* KPI Directory Overview */}
      <UserDirectoryKpis
        users={users}
        totalUsers={totalUsers}
        internalCount={internalCount}
        externalCount={externalCount}
        activeTab={activeTab}
        isLoading={isUsersLoading}
      />

      {/* Directory Management Surface */}
      <div className="flex flex-col gap-3">
        {/* Navigation Tabs: Internal vs External */}
        <div className="flex items-center justify-between">
          <Tabs
            value={activeTab}
            onValueChange={(val) =>
              handleTabChange(val as "internal" | "external")
            }
          >
            <TabsList variant="line" className="h-9">
              <TabsTrigger
                value="internal"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Shield className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>Internal Staff</span>
                <Badge variant="secondary" size="xs">
                  {internalCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="external"
                className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Building2 className="size-3.5 stroke-[2]" aria-hidden="true" />
                <span>External Partners</span>
                <Badge variant="secondary" size="xs">
                  {externalCount}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Directory Frame: Dynamic Search/Filters Toolbar + Table + Pagination */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {/* Dynamic Toolbar: Swaps to bulk action controls when items are selected */}
          <UserSearchFiltersBar
            currentUserRole={currentUserRole}
            searchTerm={searchTerm}
            onSearchChange={(val) => {
              setSelectedUserIds([]);
              setSearchTerm(val);
              resetPaginationOnFilterChange();
            }}
            selectedRole={selectedRole}
            onRoleChange={(val) => {
              setSelectedUserIds([]);
              setSelectedRole(val);
              resetPaginationOnFilterChange();
            }}
            selectedStatus={selectedStatus}
            onStatusChange={(val) => {
              setSelectedUserIds([]);
              setSelectedStatus(val);
              resetPaginationOnFilterChange();
            }}
            onResetFilters={handleFilterReset}
            showRoleFilter={showRoleFilter}
            isExternalTab={isExternalTab}
            selectedCount={selectedUserIds.length}
            onClearSelection={() => setSelectedUserIds([])}
            onBulkActivate={() => setBulkAction("activate")}
            onBulkDeactivate={() => setBulkAction("deactivate")}
          />

          {/* Table with Row Selection */}
          <UserTable
            users={users}
            isLoading={isUsersLoading}
            currentUserRole={currentUserRole}
            currentUserId={currentUserId || ""}
            selectedUserIds={selectedUserIds}
            onSelectAll={handleSelectAll}
            onSelectUser={handleSelectUser}
            onToggleStatus={handleOpenToggleConfirm}
            onViewUser={(member) => setViewingUserId(member.id)}
            activeTab={activeTab}
            onResetFilters={handleFilterReset}
            pagination={
              (totalUsers > 0 || isUsersLoading) && (
                <DataTablePagination
                  currentPage={currentPageIndex + 1}
                  hasNextPage={!!hasNextPage}
                  hasPreviousPage={currentPageIndex > 0}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                  onPageSelect={handlePageSelect}
                  totalItems={totalUsers}
                  pageSize={pageSize}
                  pageSizeOptions={[10, 20, 30, 50]}
                  onPageSizeChange={setPageSize}
                  itemLabel={activeTab === "external" ? "external partners" : "staff"}
                  isLoading={isUsersLoading}
                  variant="table-footer"
                />
              )
            }
          />
        </div>
      </div>

      {/* Bulk Status Confirmation Dialog */}
      <BulkToggleStatusDialog
        selectedUsers={selectedUsersList}
        action={bulkAction}
        onClose={() => setBulkAction(null)}
        onSuccess={() => setSelectedUserIds([])}
      />

      {/* Single Account Status Confirmation Dialog */}
      <ToggleUserStatusDialog
        targetMember={targetMemberToToggle}
        onClose={() => setTargetMemberToToggle(null)}
      />

      {/* Slide-over User Profile Sheet Drawer */}
      <ViewUserSheet
        user={users.find((u) => u.id === activeViewingUserId)}
        userId={activeViewingUserId}
        open={Boolean(activeViewingUserId)}
        onClose={handleCloseViewUser}
        currentUserRole={currentUserRole}
        currentUserId={currentUserId}
        onToggleStatus={handleOpenToggleConfirm}
      />

      {/* ReUI Add User Modal Dialog */}
      <AddUserDialog
        open={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        defaultCategory={activeTab}
      />
    </div>
  );
}

export const FacultyManagement = UserManagement;

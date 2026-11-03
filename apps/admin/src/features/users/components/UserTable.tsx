import React from "react";
import { Users, Building2 } from "lucide-react";
import type { UserMember, RoleType } from "@/features/users";
import UserTableRow from "./UserTableRow";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ColumnHeaderFilter } from "@/components/custom/table";
import {
  isAllowedToManageRole,
  getManagedRolesForFilter,
} from "@/features/users/utils/userUtils";

interface UserTableProps {
  users: UserMember[];
  isLoading: boolean;
  currentUserRole: RoleType;
  currentUserId: string;
  onToggleStatus: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string,
  ) => void;
  onEditRole?: (member: UserMember) => void;
  pagination?: React.ReactNode;
  activeTab?: "internal" | "external";
  selectedRole?: string;
  onRoleChange?: (val: string) => void;
  selectedStatus?: string;
  onStatusChange?: (val: string) => void;
  showRoleFilter?: boolean;
}

function UserTableSkeleton({ rowCount = 5 }: { rowCount?: number }) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="border-b border-border hover:bg-transparent">
          {/* User profile */}
          <TableCell className="py-3 px-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full shrink-0" />
              <div className="space-y-1.5 min-w-0">
                <Skeleton className="h-3.5 w-28 sm:w-36 rounded" />
                <Skeleton className="h-2.5 w-36 sm:w-48 rounded" />
              </div>
            </div>
          </TableCell>
          {/* Role */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <Skeleton className="h-5 w-24 rounded-full" />
          </TableCell>
          {/* Status */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          {/* Last active */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <Skeleton className="h-3.5 w-16 rounded" />
          </TableCell>
          {/* Actions */}
          <TableCell className="py-3 px-4 text-right">
            <div className="flex items-center justify-end gap-1">
              <Skeleton className="size-8 rounded-lg" />
              <Skeleton className="size-8 rounded-lg" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function UserTable({
  users,
  isLoading,
  currentUserRole,
  currentUserId,
  onToggleStatus,
  onEditRole,
  pagination,
  activeTab = "internal",
  selectedRole,
  onRoleChange,
  selectedStatus,
  onStatusChange,
  showRoleFilter: propShowRoleFilter,
}: UserTableProps) {
  const isExternal = activeTab === "external";
  const roleFilterOptions = getManagedRolesForFilter(currentUserRole);
  const showRoleFilter =
    propShowRoleFilter !== undefined
      ? propShowRoleFilter
      : !isExternal && roleFilterOptions.length > 0;

  return (
    <TooltipProvider delayDuration={150}>
      <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden w-full">
        {!isLoading && users.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground flex flex-col items-center justify-center gap-3">
            <div className="size-12 rounded-xl bg-muted/60 ring-1 ring-border/80 flex items-center justify-center text-muted-foreground/70">
              {isExternal ? (
                <Building2 className="size-6 stroke-[1.5]" />
              ) : (
                <Users className="size-6 stroke-[1.5]" />
              )}
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-foreground text-sm">
                {isExternal ? "No External Users Found" : "No Internal Users Found"}
              </p>
              <p className="text-xs max-w-xs text-muted-foreground">
                {isExternal
                  ? "No review center partner accounts match the filter criteria."
                  : "No internal user accounts match the filter criteria."}
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table className="w-full text-left border-collapse">
              <TableHeader className="bg-muted/40 border-b border-border">
                <TableRow className="border-b border-border hover:bg-transparent">
                  <TableHead className="h-10 py-2.5 px-4 text-xs font-semibold text-muted-foreground select-none">
                    User Profile
                  </TableHead>
                  <TableHead className="hidden sm:table-cell h-10 py-2.5 px-4 text-xs font-semibold text-muted-foreground select-none">
                    {showRoleFilter && onRoleChange && selectedRole ? (
                      <ColumnHeaderFilter
                        title="Role"
                        selectedValue={selectedRole}
                        onSelect={onRoleChange}
                        options={roleFilterOptions.map((opt) => ({
                          label: opt.label,
                          value: opt.value,
                        }))}
                        allOptionLabel="All Roles"
                      />
                    ) : (
                      "Role"
                    )}
                  </TableHead>
                  <TableHead className="hidden sm:table-cell h-10 py-2.5 px-4 text-xs font-semibold text-muted-foreground select-none">
                    {onStatusChange && selectedStatus ? (
                      <ColumnHeaderFilter
                        title="Account Status"
                        selectedValue={selectedStatus}
                        onSelect={onStatusChange}
                        options={[
                          { label: "Active Accounts", value: "ACTIVE" },
                          { label: "Deactivated", value: "DEACTIVATED" },
                        ]}
                        allOptionLabel="All Statuses"
                      />
                    ) : (
                      "Account Status"
                    )}
                  </TableHead>
                  <TableHead className="hidden sm:table-cell h-10 py-2.5 px-4 text-xs font-semibold text-muted-foreground select-none">
                    Last Login Activity
                  </TableHead>
                  <TableHead className="h-10 py-2.5 px-4 text-xs font-semibold text-muted-foreground text-right select-none">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border">
                {isLoading ? (
                  <UserTableSkeleton rowCount={5} />
                ) : (
                  users.map((user) => (
                    <UserTableRow
                      key={user.id}
                      member={user}
                      canManage={
                        user.id !== currentUserId &&
                        isAllowedToManageRole(currentUserRole, user.role)
                      }
                      currentUserRole={currentUserRole}
                      currentUserId={currentUserId}
                      onToggleStatus={onToggleStatus}
                      onEditRole={onEditRole}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
        {pagination}
      </div>
    </TooltipProvider>
  );
}

export const FacultyTable = UserTable;

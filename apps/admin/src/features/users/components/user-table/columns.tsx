import React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Building2, Shield, Clock } from "lucide-react";
import type { UserMember, RoleType } from "@/features/users";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DataGridColumnHeader } from "@/components/reui/data-grid/data-grid-column-header";
import {
  getRoleBadgeColor,
  isUserOnline,
} from "@/features/users/utils/userUtils";
import { cn } from "@/lib/utils";
import { UserTableActionsDropdown } from "./UserTableActionsDropdown";

export const formatLastActive = (dateStr?: string) => {
  if (!dateStr) return "Never";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const formatRoleName = (role?: string) => {
  const r = String(role || "").toUpperCase();
  if (r === "SUPERADMIN") return "Super Admin";
  if (r === "DEAN") return "Dean";
  if (r === "TEAMLEAD") return "Team Lead";
  if (r === "TEACHER") return "Teacher";
  if (r === "REVIEWCENTER" || r === "EXTERNAL") return "Review Center";
  return role ? String(role) : "User";
};

export interface GetUserTableColumnsOptions {
  currentUserRole: RoleType;
  currentUserId: string;
  onSelectAll?: (selected: boolean) => void;
  onSelectUser?: (userId: string, selected: boolean) => void;
  onViewUser?: (member: UserMember) => void;
  onToggleStatus: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string
  ) => void;
}

export function getUserTableColumns({
  currentUserRole,
  currentUserId,
  onSelectAll,
  onSelectUser,
  onViewUser,
  onToggleStatus,
}: GetUserTableColumnsOptions): ColumnDef<UserMember>[] {
  return [
    {
      id: "select",
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(val) => {
            const checked = Boolean(val);
            table.toggleAllPageRowsSelected(checked);
            onSelectAll?.(checked);
          }}
          aria-label="Select all manageable rows on current page"
          className="cursor-pointer"
        />
      ),
      cell: ({ row }) => {
        const canSelect = row.getCanSelect();
        return canSelect ? (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(val) => {
              const checked = Boolean(val);
              row.toggleSelected(checked);
              onSelectUser?.(row.original.id, checked);
            }}
            aria-label={`Select ${row.original.name}`}
            className="cursor-pointer"
          />
        ) : (
          <span className="size-4 block" aria-hidden="true" />
        );
      },
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="User Profile" />
      ),
      cell: ({ row }) => {
        const member = row.original;
        const isOnline = isUserOnline(member.lastActiveAt, member.isActive);

        return (
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <Avatar className="size-8 rounded-full border border-border bg-muted/50">
                {member.avatarUrl ? (
                  <AvatarImage src={member.avatarUrl} alt={member.name} />
                ) : null}
                <AvatarFallback className="text-xs font-semibold uppercase text-muted-foreground bg-muted/60">
                  {member.name ? member.name.slice(0, 2) : "U"}
                </AvatarFallback>
              </Avatar>
              <span
                className={cn(
                  "absolute -bottom-0.5 -right-0.5 size-2 rounded-full ring-2 ring-card transition-colors",
                  isOnline ? "bg-success" : "bg-muted-foreground/30"
                )}
                title={isOnline ? "Online Now" : "Offline"}
              />
            </div>
            <div className="flex flex-col min-w-0">
              <button
                type="button"
                onClick={() => onViewUser?.(member)}
                className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[220px] cursor-pointer"
              >
                {member.name}
              </button>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal">
                {member.email && (
                  <span className="truncate max-w-[160px] text-muted-foreground">
                    {member.email}
                  </span>
                )}
                {member.employeeId && (
                  <>
                    <span className="text-muted-foreground/40">&bull;</span>
                    <span className="font-mono text-muted-foreground/80">
                      {member.employeeId}
                    </span>
                  </>
                )}
                {member.companyName && (
                  <>
                    <span className="text-muted-foreground/40">&bull;</span>
                    <span className="truncate max-w-[130px] text-purple-600 dark:text-purple-400 font-medium">
                      {member.companyName}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "role",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Role" />
      ),
      cell: ({ row }) => {
        const member = row.original;
        const isExt =
          String(member.role).toUpperCase() === "EXTERNAL" ||
          String(member.role).toUpperCase() === "REVIEWCENTER" ||
          Boolean(member.companyName);

        return (
          <Badge
            variant="outline"
            radius="full"
            className={cn(
              "inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-medium tracking-normal",
              getRoleBadgeColor(member.role)
            )}
          >
            {isExt ? (
              <Building2 className="size-3" aria-hidden="true" />
            ) : (
              <Shield className="size-3" aria-hidden="true" />
            )}
            {formatRoleName(member.role)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "accountStatus",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Account Status" />
      ),
      cell: ({ row }) => {
        const member = row.original;
        const isAccountActive =
          member.accountStatus === "ACTIVE" ||
          member.accountStatus !== "DEACTIVATED";

        return (
          <Badge
            variant={isAccountActive ? "success-light" : "warning-light"}
            radius="full"
            className="inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-medium tracking-normal"
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isAccountActive ? "bg-success" : "bg-warning"
              )}
              aria-hidden="true"
            />
            {isAccountActive ? "Active" : "Deactivated"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "lastActiveAt",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Last Login Activity" />
      ),
      cell: ({ row }) => (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal">
          <Clock className="size-3.5 text-muted-foreground/70 shrink-0" aria-hidden="true" />
          {formatLastActive(row.original.lastActiveAt)}
        </span>
      ),
    },
    {
      id: "actions",
      enableSorting: false,
      header: () => (
        <div className="text-right text-xs font-semibold text-muted-foreground">
          Actions
        </div>
      ),
      cell: ({ row }) => (
        <UserTableActionsDropdown
          member={row.original}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          onViewUser={onViewUser}
          onToggleStatus={onToggleStatus}
        />
      ),
    },
  ];
}

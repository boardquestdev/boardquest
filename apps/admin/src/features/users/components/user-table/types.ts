import type React from "react";
import type { UserMember, RoleType } from "@/features/users";

export interface UserTableProps {
  users: UserMember[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  currentUserRole: RoleType;
  currentUserId: string;
  selectedUserIds?: string[];
  onSelectAll?: (selected: boolean) => void;
  onSelectUser?: (userId: string, selected: boolean) => void;
  onToggleStatus: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string
  ) => void;
  onViewUser?: (member: UserMember) => void;
  pagination?: React.ReactNode;
  activeTab?: "internal" | "external";
  onResetFilters?: () => void;
}

export interface UserTableSkeletonProps {
  rowCount?: number;
}

export interface UserTableEmptyProps {
  isExternal: boolean;
  onResetFilters?: () => void;
}

export interface UserTableErrorProps {
  onRetry?: () => void;
}

export interface UserTableActionsDropdownProps {
  member: UserMember;
  currentUserId: string;
  currentUserRole: RoleType;
  onViewUser?: (member: UserMember) => void;
  onToggleStatus: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string
  ) => void;
}

import { useState } from "react";
import { User } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { useUsers, useUser } from "@/features/users/api/useUsers";
import {
  getRoleTitle,
  isAllowedToManageRole,
  canEditUserRole,
  isUserOnline,
} from "@/features/users/utils/userUtils";
import {
  UserSheetHeader,
  UserSheetIdentitySection,
  UserSheetSubjectsSection,
  UserSheetActivitySection,
} from "./sheet";
import ToggleUserStatusDialog from "./ToggleUserStatusDialog";
import type { UserMember, RoleType } from "@/features/users/types/types";

export interface ViewUserSheetProps {
  user?: UserMember | null;
  userId?: string | null;
  open: boolean;
  onClose: () => void;
  currentUserRole?: RoleType;
  currentUserId?: string;
  onToggleStatus?: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string
  ) => void;
}

export default function ViewUserSheet({
  user: initialUser,
  userId,
  open,
  onClose,
  currentUserRole,
  currentUserId,
  onToggleStatus,
}: ViewUserSheetProps) {
  const targetId = initialUser?.id || userId;

  // Dedicated single user query for reactive fetching of any account (including Super Admin)
  const { data: userDetailResponse, isLoading: isUserDetailLoading } = useUser(
    targetId,
    { enabled: open && Boolean(targetId) }
  );

  // Fallback directory query cache
  const { data: userResponse, isLoading: isUsersQueryLoading } = useUsers({
    enabled: open && Boolean(targetId) && !userDetailResponse?.user && !initialUser,
  });
  const usersList = userResponse?.users || userResponse?.faculties || [];
  const queryUser = userDetailResponse?.user || userDetailResponse?.faculty;
  const member = queryUser
    ? { ...(initialUser || {}), ...queryUser }
    : initialUser ||
      usersList.find((u) => u.id === targetId) ||
      null;

  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

  if (!open) return null;

  const isAccountActive =
    member?.accountStatus === "ACTIVE" || member?.accountStatus !== "DEACTIVATED";
  const isOnline = member
    ? isUserOnline(member.lastActiveAt, member.isActive)
    : false;

  const canManage =
    Boolean(member && member.role) &&
    member?.id !== currentUserId &&
    Boolean(currentUserRole) &&
    isAllowedToManageRole(currentUserRole as RoleType, member!.role as RoleType);

  const isSuperAdminAccount =
    (member?.role as string) === "SUPERADMIN" || member?.employeeId === "SA-0001";

  const canEditRole =
    Boolean(member) &&
    Boolean(currentUserRole) &&
    canEditUserRole(currentUserRole as RoleType, currentUserId, member!);

  const isExternal =
    String(member?.role).toUpperCase() === "EXTERNAL" ||
    String(member?.role).toUpperCase() === "REVIEWCENTER" ||
    Boolean(member?.companyName);

  const canManageCategories =
    String(currentUserRole) === "DEAN" ||
    String(currentUserRole) === "SUPERADMIN";

  const roleLabel = getRoleTitle(member?.role);

  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateTimeDisplay = (dateStr?: string) => {
    if (!dateStr) return "Never";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-xl data-[side=right]:sm:max-w-xl data-[side=right]:md:max-w-xl data-[side=right]:lg:max-w-xl sm:max-w-xl md:max-w-xl lg:max-w-xl flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground"
      >
        {!member && (isUsersQueryLoading || isUserDetailLoading) ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-44 w-full rounded-xl" />
          </div>
        ) : !member ? (
          <div className="p-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <User className="size-8 text-muted-foreground/60" aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>User Profile Not Found</EmptyTitle>
                <EmptyDescription>
                  The user profile could not be loaded or may have been removed.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        ) : (
          <>
            {/* Componentized Header */}
            <UserSheetHeader
              member={member}
              isOnline={isOnline}
              isAccountActive={isAccountActive}
              canEditRole={canEditRole}
              canManage={canManage}
              isSuperAdminAccount={isSuperAdminAccount}
              onEditRoleClick={() => {}}
              onToggleStatusClick={() => {
                if (onToggleStatus) {
                  onToggleStatus(
                    member.id,
                    isAccountActive,
                    member.name,
                    member.role as string,
                    member.email
                  );
                } else {
                  setIsStatusDialogOpen(true);
                }
              }}
            />

            {/* Scrollable Single-Column Body */}
            <ScrollArea className="flex-1 min-h-0 bg-background">
              <div className="p-5 sm:p-6 space-y-6">
                {/* Section 1: Account & Identity */}
                <UserSheetIdentitySection
                  member={member}
                  isAccountActive={isAccountActive}
                  currentUserRole={currentUserRole}
                  currentUserId={currentUserId}
                  canManage={canManage}
                  canEditRole={canEditRole}
                  isSuperAdminAccount={isSuperAdminAccount}
                  formatDateDisplay={formatDateDisplay}
                  formatDateTimeDisplay={formatDateTimeDisplay}
                />

                {/* Section 2: Handled Subjects (Internal Staff only) */}
                {!isExternal && member.role === "TEACHER" && (
                  <UserSheetSubjectsSection
                    member={member}
                    roleLabel={roleLabel}
                    canManageCategories={canManageCategories}
                    onCloseSheet={onClose}
                  />
                )}

                {/* Section 3: Activity & Audit Trail */}
                <UserSheetActivitySection
                  userEmail={member.email}
                  formatDateTimeDisplay={formatDateTimeDisplay}
                />
              </div>
            </ScrollArea>
          </>
        )}

        {/* Single Account Status Confirmation Dialog */}
        {member && (
          <ToggleUserStatusDialog
            targetMember={
              isStatusDialogOpen
                ? {
                    id: member.id,
                    name: member.name,
                    currentStatus: isAccountActive,
                    role: member.role as string,
                    email: member.email,
                  }
                : null
            }
            onClose={() => setIsStatusDialogOpen(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

import { Link } from "react-router-dom";
import { Eye, Shield, Power, Clock, Lock, Building2, UserCog } from "lucide-react";
import type { UserMember, RoleType } from "../types/types";
import {
  getRoleBadgeColor,
  isUserOnline,
  canEditUserRole,
} from "@/features/users/utils/userUtils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface UserTableRowProps {
  member: UserMember;
  canManage: boolean;
  currentUserRole?: RoleType;
  currentUserId?: string;
  onEditRole?: (member: UserMember) => void;
  onToggleStatus: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string,
  ) => void;
}

export default function UserTableRow({
  member,
  canManage,
  currentUserRole,
  currentUserId,
  onEditRole,
  onToggleStatus,
}: UserTableRowProps) {
  const isAccountActive =
    member?.accountStatus === "ACTIVE" || member?.accountStatus !== "DEACTIVATED";
  const isOnline = isUserOnline(member?.lastActiveAt, member?.isActive);
  const isSuperAdminAccount =
    (member?.role as string) === "SUPERADMIN" || member?.employeeId === "SA-0001";
  const canEditRole =
    Boolean(onEditRole) &&
    Boolean(currentUserRole) &&
    canEditUserRole(currentUserRole!, currentUserId, member);

  const formatLastActive = (dateStr?: string) => {
    if (!dateStr) return "Never";
    const date = new Date(dateStr);
    const diffMs = Date.now() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    if (diffMinutes < 5) return "Active now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const formatRoleName = (role?: any) => {
    const r = String(role || "").toUpperCase();
    if (r === "SUPERADMIN") return "Super Admin";
    if (r === "DEAN") return "Dean";
    if (r === "TEAMLEAD") return "Team Lead";
    if (r === "TEACHER") return "Teacher";
    if (r === "REVIEWCENTER" || r === "EXTERNAL") return "Review Center";
    return role ? String(role) : "User";
  };

  const isExternal =
    String(member.role).toUpperCase() === "EXTERNAL" ||
    String(member.role).toUpperCase() === "REVIEWCENTER" ||
    Boolean(member.companyName);

  return (
    <TableRow className="hover:bg-muted/40 transition-colors group border-b border-border">
      {/* Profile Column */}
      <TableCell className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <Avatar className="size-9 rounded-full ring-1 ring-border/60 bg-muted/50">
              {member.avatarUrl ? (
                <AvatarImage src={member.avatarUrl} alt={member.name} />
              ) : null}
              <AvatarFallback className="text-xs font-semibold uppercase text-muted-foreground bg-muted/60">
                {member.name ? member.name.slice(0, 2) : "U"}
              </AvatarFallback>
            </Avatar>
            <span
              className={cn(
                "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-card transition-colors",
                isOnline ? "bg-emerald-500" : "bg-muted-foreground/30"
              )}
              title={isOnline ? "Online Now" : "Offline"}
            />
          </div>
          <div className="flex flex-col min-w-0">
            <Link
              to={`/faculty-management/view/${member.id}`}
              className="text-xs sm:text-sm font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[220px]"
            >
              {member.name}
            </Link>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-normal">
              {member.email && (
                <>
                  <span className="truncate max-w-[160px] text-muted-foreground">
                    {member.email}
                  </span>
                </>
              )}
              {member.companyName && (
                <>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="truncate max-w-[130px] text-purple-600 dark:text-purple-400 font-medium">
                    {member.companyName}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </TableCell>

      {/* Role Column */}
      <TableCell className="hidden sm:table-cell py-3 px-4">
        <Badge
          variant="outline"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-normal",
            getRoleBadgeColor(member.role)
          )}
        >
          {isExternal ? (
            <Building2 className="size-3" />
          ) : (
            <Shield className="size-3" />
          )}
          {formatRoleName(member.role)}
        </Badge>
      </TableCell>

      {/* Account Status Column */}
      <TableCell className="hidden sm:table-cell py-3 px-4">
        <Badge
          variant="outline"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-normal",
            isAccountActive
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
              : "bg-muted text-muted-foreground border-border"
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              isAccountActive ? "bg-emerald-500" : "bg-muted-foreground/60"
            )}
          />
          {isAccountActive ? "Active" : "Inactive"}
        </Badge>
      </TableCell>

      {/* Last Activity Column */}
      <TableCell className="hidden sm:table-cell py-3 px-4">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal">
          <Clock className="size-3.5 text-muted-foreground/70 shrink-0" />
          {formatLastActive(member.lastActiveAt)}
        </span>
      </TableCell>

      {/* Actions Column */}
      <TableCell className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <Link
                  to={`/faculty-management/view/${member.id}`}
                  aria-label="View user details"
                >
                  <Eye className="size-4" />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">View details</TooltipContent>
          </Tooltip>

          {canEditRole && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => onEditRole?.(member)}
                  className="size-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                  aria-label="Edit user role"
                >
                  <UserCog className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">Edit role</TooltipContent>
            </Tooltip>
          )}

          {canManage && !isSuperAdminAccount && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() =>
                    onToggleStatus(
                      member.id,
                      isAccountActive,
                      member.name,
                      member.role as string,
                      member.email,
                    )
                  }
                  className={cn(
                    "size-8 rounded-lg transition-colors cursor-pointer",
                    isAccountActive
                      ? "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      : "text-amber-600 hover:text-emerald-600 hover:bg-emerald-500/10"
                  )}
                  aria-label={
                    isAccountActive ? "Deactivate user" : "Activate user"
                  }
                >
                  <Power className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                {isAccountActive ? "Deactivate user" : "Activate user"}
              </TooltipContent>
            </Tooltip>
          )}

          {canManage && isSuperAdminAccount && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="size-8 rounded-lg text-muted-foreground/40 flex items-center justify-center cursor-not-allowed">
                  <Lock className="size-4" />
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">Protected Super Admin</TooltipContent>
            </Tooltip>
          )}

          {!canManage && (
            <span className="text-[11px] text-muted-foreground/40 font-medium italic ml-1 select-none">
              Locked
            </span>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

export const FacultyTableRow = UserTableRow;

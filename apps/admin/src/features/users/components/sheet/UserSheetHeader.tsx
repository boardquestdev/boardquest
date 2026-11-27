import {
  Shield,
  Power,
  Mail,
  Phone,
  UserCog,
  Building2,
} from "lucide-react";
import { SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { getRoleBadgeColor, getRoleTitle } from "@/features/users/utils/userUtils";
import type { UserMember } from "@/features/users/types/types";
import { cn } from "@/lib/utils";

export interface UserSheetHeaderProps {
  member: UserMember;
  isOnline: boolean;
  isAccountActive: boolean;
  canEditRole: boolean;
  canManage: boolean;
  isSuperAdminAccount: boolean;
  onEditRoleClick: () => void;
  onToggleStatusClick: () => void;
}

export function UserSheetHeader({
  member,
  isOnline,
  isAccountActive,
  canEditRole,
  canManage,
  isSuperAdminAccount,
  onEditRoleClick,
  onToggleStatusClick,
}: UserSheetHeaderProps) {
  const roleLabel = getRoleTitle(member.role);
  const isExternal =
    String(member.role).toUpperCase() === "EXTERNAL" ||
    String(member.role).toUpperCase() === "REVIEWCENTER" ||
    Boolean(member.companyName);

  return (
    <SheetHeader className="p-4 sm:p-5 pr-12 sm:pr-12 border-b border-border bg-card shrink-0 gap-3">
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative shrink-0">
            <Avatar className="size-12 sm:size-14 rounded-md border border-border bg-muted/60">
              {member.avatarUrl ? (
                <AvatarImage
                  src={member.avatarUrl}
                  alt={member.name}
                  className="object-cover"
                />
              ) : null}
              <AvatarFallback className="font-bold text-base sm:text-lg text-primary bg-primary/10 rounded-md uppercase">
                {(member.name || "U").slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <span
              className={cn(
                "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-card transition-colors",
                isOnline ? "bg-success" : "bg-muted-foreground/30"
              )}
              title={isOnline ? "Online Now" : "Offline"}
            />
          </div>

          <div className="space-y-0.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <SheetTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                {member.name || "User Details"}
              </SheetTitle>
              {/* <Badge
                variant="outline"
                className={cn(
                  "inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-semibold uppercase",
                  getRoleBadgeColor(member.role)
                )}
              >
                {isExternal ? (
                  <Building2 className="size-3" aria-hidden="true" />
                ) : (
                  <Shield className="size-3" aria-hidden="true" />
                )}
                <span>{roleLabel}</span>
              </Badge>

              <Badge
                variant={isAccountActive ? "success-light" : "warning-light"}
                className="inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-semibold"
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    isAccountActive ? "bg-success" : "bg-warning"
                  )}
                  aria-hidden="true"
                />
                <span>{isAccountActive ? "Active" : "Deactivated"}</span>
              </Badge> */}
            </div>

            <SheetDescription className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground min-w-0">
              {member.email && (
                <span className="truncate min-w-0 max-w-full">{member.email}</span>
              )}
              {/* {member.employeeId && (
                <>
                  <span aria-hidden="true">&bull;</span>
                  <span className="font-mono">{member.employeeId}</span>
                </>
              )} */}
              {isExternal && member.companyName && (
                <>  
                  <span aria-hidden="true">&bull;</span>
                  <span className="font-medium text-purple-600 dark:text-purple-400 truncate">
                    {member.companyName}
                  </span>
                </>
              )}
            </SheetDescription>
          </div>
        </div>
      </div>

      {/* Quick Actions Row */}
      {/* <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/50">
        {canEditRole && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEditRoleClick}
            className="gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <UserCog className="size-3.5 text-primary" aria-hidden="true" />
            <span>Edit Role</span>
          </Button>
        )}

        {canManage && !isSuperAdminAccount && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleStatusClick}
            className={cn(
              "gap-1.5 text-xs font-semibold cursor-pointer",
              isAccountActive
                ? "text-destructive hover:text-destructive"
                : "text-foreground"
            )}
          >
            <Power className="size-3.5" aria-hidden="true" />
            <span>
              {isAccountActive ? "Deactivate Account" : "Activate Account"}
            </span>
          </Button>
        )}

        {member.email && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <a href={`mailto:${member.email}`}>
              <Mail className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Send Email</span>
            </a>
          </Button>
        )}

        {member.phoneNumber && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <a href={`tel:${member.phoneNumber}`}>
              <Phone className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Call</span>
            </a>
          </Button>
        )}
      </div> */}
    </SheetHeader>
  );
}

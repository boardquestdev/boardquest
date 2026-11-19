import React from "react";
import { MoreHorizontal, Eye, Power, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isAllowedToManageRole } from "@/features/users/utils/userUtils";
import { cn } from "@/lib/utils";
import type { UserTableActionsDropdownProps } from "./types";

export function UserTableActionsDropdown({
  member,
  currentUserId,
  currentUserRole,
  onViewUser,
  onToggleStatus,
}: UserTableActionsDropdownProps) {
  const canManage =
    member.id !== currentUserId &&
    isAllowedToManageRole(currentUserRole, member.role);
  const isSuperAdminAccount =
    (member.role as string) === "SUPERADMIN" ||
    member.employeeId === "SA-0001";
  const isAccountActive =
    member.accountStatus === "ACTIVE" ||
    member.accountStatus !== "DEACTIVATED";

  return (
    <div className="flex items-center justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label={`Actions for ${member.name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 text-xs">
          <DropdownMenuItem
            onClick={() => onViewUser?.(member)}
            className="cursor-pointer gap-2 text-xs"
          >
            <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>View details</span>
          </DropdownMenuItem>

          {canManage && !isSuperAdminAccount && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  onToggleStatus(
                    member.id,
                    isAccountActive,
                    member.name,
                    member.role as string,
                    member.email
                  )
                }
                className={cn(
                  "cursor-pointer gap-2 text-xs",
                  isAccountActive
                    ? "text-destructive focus:text-destructive"
                    : "text-success focus:text-success"
                )}
              >
                <Power className="size-3.5" aria-hidden="true" />
                <span>
                  {isAccountActive
                    ? "Deactivate account"
                    : "Activate account"}
                </span>
              </DropdownMenuItem>
            </>
          )}

          {canManage && isSuperAdminAccount && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled
                className="gap-2 text-xs text-muted-foreground/60 cursor-not-allowed"
              >
                <Lock className="size-3.5" aria-hidden="true" />
                <span>Protected account</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

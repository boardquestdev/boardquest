import React, { useState, useEffect } from "react";
import {
  Shield,
  ShieldAlert,
  UserCog,
  Check,
  AlertTriangle,
  Loader2,
  Lock,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { showFeedback } from "@/components/modal";
import {
  useUpdateUserRole,
  useActiveDean,
} from "@/features/users/api/useUsers";
import {
  getRoleBadgeColor,
  getRoleTitle,
  getAllowedRolesToAssign,
  isInternalUser,
} from "@/features/users/utils/userUtils";
import type { UserMember, RoleType } from "../types/types";
import { UserRole } from "@/types/question";

export interface EditUserRoleDialogProps {
  targetMember: UserMember | null;
  currentUserRole: RoleType;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: (newRole: RoleType) => void;
}

export default function EditUserRoleDialog({
  targetMember,
  currentUserRole,
  isOpen: propIsOpen,
  onClose,
  onSuccess,
}: EditUserRoleDialogProps) {
  const isOpen = propIsOpen !== undefined ? propIsOpen : Boolean(targetMember);
  const updateRoleMutation = useUpdateUserRole();

  const [selectedRole, setSelectedRole] = useState<RoleType>(
    (targetMember?.role as RoleType) || UserRole.TEACHER,
  );

  useEffect(() => {
    if (targetMember?.role) {
      setSelectedRole(targetMember.role as RoleType);
    }
  }, [targetMember]);



  const isSelectingDean =
    String(selectedRole).toUpperCase() === "DEAN";
  const wasDean =
    String(targetMember?.role || "").toUpperCase() === "DEAN";

  const isCurrentActive =
    Boolean(targetMember) &&
    (targetMember?.accountStatus === "ACTIVE" ||
      targetMember?.isActive !== false);

  // Check if there is currently an active Dean in the system to warn user
  const { data: activeDean, isLoading: isLoadingDean } = useActiveDean(
    isOpen && Boolean(targetMember) && isCurrentActive && isSelectingDean && !wasDean,
  );

  if (!targetMember) return null;

  const isInternal = isInternalUser(targetMember);
  const isSuperAdminAccount =
    (targetMember.role as string) === "SUPERADMIN" &&
    targetMember.employeeId === "SA-0001";

  const allowedRoles = getAllowedRolesToAssign(currentUserRole);

  const hasActiveDeanConflict = Boolean(
    isCurrentActive &&
      isSelectingDean &&
      !wasDean &&
      activeDean &&
      activeDean.id !== targetMember.id,
  );

  const wasTeacher = String(targetMember.role).toUpperCase() === "TEACHER";
  const willLoseSubjects =
    wasTeacher &&
    String(selectedRole).toUpperCase() !== "TEACHER" &&
    ((targetMember.handledSubjectIds?.length || 0) > 0 ||
      (targetMember.handledSubjects?.length || 0) > 0);

  const isUnchanged =
    String(selectedRole).toUpperCase() ===
    String(targetMember.role).toUpperCase();

  const handleConfirmRoleChange = () => {
    if (isUnchanged) {
      onClose();
      return;
    }

    if (!isInternal) {
      showFeedback.error("Role editing is only allowed for internal users.");
      return;
    }

    updateRoleMutation.mutate(
      {
        id: targetMember.id,
        role: selectedRole,
      },
      {
        onSuccess: (res: any) => {
          const replaced =
            res?.data?.data?.replacedDean || (hasActiveDeanConflict ? activeDean : null);

          if (replaced) {
            showFeedback.success(
              `${targetMember.name}'s role was updated to Dean. Former Dean ${replaced.name} has been deactivated.`,
            );
          } else {
            showFeedback.success(
              `${targetMember.name}'s role was updated to ${getRoleTitle(selectedRole)}.`,
            );
          }
          onClose();
          onSuccess?.(selectedRole);
        },
        onError: (err: any) => {
          showFeedback.error(
            err.response?.data?.message || "Failed to update user role.",
          );
        },
      },
    );
  };

  const initials = (targetMember.name || "U").slice(0, 2).toUpperCase();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card rounded-2xl p-6 border border-border shadow-2xl max-w-lg flex flex-col font-sans text-foreground">
        <DialogHeader className="text-left pb-3 border-b border-border/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl border bg-primary/10 text-primary border-primary/20">
              <UserCog size={18} className="stroke-[2.5]" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground">
                Edit User Role
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Change system privileges and responsibility level for internal staff.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Not an Internal User Guard */}
        {!isInternal ? (
          <div className="py-6 flex flex-col items-center gap-3 text-center">
            <ShieldAlert className="text-amber-500 size-10" />
            <p className="text-sm font-semibold text-foreground">
              External User Role Cannot Be Edited
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              Role editing is strictly restricted to internal institution users (Teachers,
              Team Leads, Deans, and Super Administrators).
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="mt-2 rounded-xl text-xs"
            >
              Close
            </Button>
          </div>
        ) : isSuperAdminAccount ? (
          <div className="py-6 flex flex-col items-center gap-3 text-center">
            <Lock className="text-muted-foreground size-10" />
            <p className="text-sm font-semibold text-foreground">
              Protected Super Administrator Account
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              The primary Super Administrator account (ID: {targetMember.employeeId}) is system-protected and cannot be demoted or changed.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="mt-2 rounded-xl text-xs"
            >
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Target User Summary Card */}
            <div className="p-3 bg-muted/40 rounded-xl border border-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar className="h-9 w-9 border border-border bg-muted">
                  <AvatarFallback className="font-bold text-xs uppercase bg-primary/10 text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-foreground truncate">
                    {targetMember.name}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">
                    ID: {targetMember.employeeId} &bull; {targetMember.email}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-[9.5px] uppercase tracking-wider font-semibold text-muted-foreground">
                  Current
                </span>
                <Badge
                  variant="outline"
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wide uppercase ${getRoleBadgeColor(
                    targetMember.role,
                  )}`}
                >
                  <Shield size={9} />
                  {getRoleTitle(targetMember.role)}
                </Badge>
              </div>
            </div>

            {/* Role Options Selection */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Select New Role
              </label>

              <div className="grid grid-cols-1 gap-2 max-h-[260px] overflow-y-auto pr-1">
                {allowedRoles.map((roleOpt) => {
                  const isSelected =
                    String(selectedRole).toUpperCase() ===
                    String(roleOpt.value).toUpperCase();
                  const isCurrentRole =
                    String(targetMember.role).toUpperCase() ===
                    String(roleOpt.value).toUpperCase();

                  return (
                    <button
                      key={roleOpt.value}
                      type="button"
                      onClick={() => setSelectedRole(roleOpt.value)}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? "bg-primary/5 border-primary ring-1 ring-primary/40 shadow-xs"
                          : "bg-card border-border hover:bg-muted/50 hover:border-border/80"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {roleOpt.label}
                          </span>
                          {isCurrentRole && (
                            <Badge
                              variant="outline"
                              className="text-[9px] font-semibold py-0 px-1.5 h-4 bg-muted text-muted-foreground border-border"
                            >
                              Current
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                          {roleOpt.description}
                        </p>
                      </div>

                      <div
                        className={`size-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30 bg-transparent"
                        }`}
                      >
                        {isSelected && <Check size={10} className="stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Warnings */}
            {hasActiveDeanConflict && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                <ShieldAlert className="text-amber-600 dark:text-amber-400 size-4 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold">Sole Active Dean Policy Notice</span>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-normal">
                    Promoting this active user to Dean will automatically deactivate the current active Dean (
                    <strong>{activeDean?.name || "Active Dean"}</strong>).
                  </p>
                </div>
              </div>
            )}

            {willLoseSubjects && (
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-800 dark:text-sky-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                <AlertTriangle className="text-sky-600 dark:text-sky-400 size-4 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold">Handled Subjects Unassignment</span>
                  <p className="text-[11px] text-sky-700 dark:text-sky-300 leading-normal">
                    Deans and Team Leads have academic program-wide coverage. Any currently assigned handled subject responsibilities will be cleared automatically.
                  </p>
                </div>
              </div>
            )}

            <DialogFooter className="pt-2 border-t border-border/70 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={onClose}
                disabled={updateRoleMutation.isPending}
                className="rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                type="button"
                onClick={handleConfirmRoleChange}
                disabled={
                  isUnchanged ||
                  updateRoleMutation.isPending ||
                  isLoadingDean
                }
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl text-xs font-semibold cursor-pointer shadow-xs min-w-[100px]"
              >
                {updateRoleMutation.isPending ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={13} className="animate-spin" />
                    Updating...
                  </span>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

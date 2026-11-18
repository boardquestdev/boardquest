import { useState } from "react";
import { User, Shield, Pencil, Check, X, Loader2, Building2 } from "lucide-react";
import { Frame, FrameHeader, FrameTitle, FramePanel } from "@/components/reui/frame";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { showFeedback } from "@/components/modal";
import { useUpdateUser } from "@/features/users/api/useUsers";
import {
  getRoleBadgeColor,
  getRoleTitle,
  getAllowedRolesToAssign,
  canEditUserRole,
  normalizeRole,
} from "@/features/users/utils/userUtils";
import type { UserMember, RoleType } from "@/features/users/types/types";
import { cn } from "@/lib/utils";

export interface UserSheetIdentitySectionProps {
  member: UserMember;
  isAccountActive: boolean;
  currentUserRole?: RoleType;
  currentUserId?: string;
  canManage?: boolean;
  canEditRole?: boolean;
  isSuperAdminAccount?: boolean;
  formatDateDisplay: (dateStr?: string) => string;
  formatDateTimeDisplay: (dateStr?: string) => string;
  onUpdated?: () => void;
}

export function UserSheetIdentitySection({
  member,
  isAccountActive: initialIsAccountActive,
  currentUserRole,
  currentUserId,
  canManage: _canManage,
  canEditRole: canEditRoleProp,
  isSuperAdminAccount: isSuperAdminAccountProp,
  formatDateDisplay,
  formatDateTimeDisplay,
  onUpdated,
}: UserSheetIdentitySectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: member.name || "",
    phoneNumber: member.phoneNumber || "",
    employeeId: member.employeeId || "",
    role: member.role,
    accountStatus: (initialIsAccountActive ? "ACTIVE" : "DEACTIVATED") as "ACTIVE" | "DEACTIVATED",
    companyName: member.companyName || "",
    location: member.location || "Philippines",
  });

  const updateUserMutation = useUpdateUser();

  const isExternal =
    String(member.role).toUpperCase() === "EXTERNAL" ||
    String(member.role).toUpperCase() === "REVIEWCENTER" ||
    Boolean(member.companyName);

  const isSuperAdminAccount =
    isSuperAdminAccountProp !== undefined
      ? isSuperAdminAccountProp
      : (member.role as string) === "SUPERADMIN" || member.employeeId === "SA-0001";

  const canEditRole =
    canEditRoleProp !== undefined
      ? canEditRoleProp
      : Boolean(currentUserRole) &&
        canEditUserRole(currentUserRole as RoleType, currentUserId, member);

  const roleLabel = getRoleTitle(member.role);

  // Start editing and populate draft form
  const handleStartEdit = () => {
    setFormData({
      name: member.name || "",
      phoneNumber: member.phoneNumber || "",
      employeeId: member.employeeId || "",
      role: member.role,
      accountStatus: initialIsAccountActive ? "ACTIVE" : "DEACTIVATED",
      companyName: member.companyName || "",
      location: member.location || "Philippines",
    });
    setIsEditing(true);
  };

  // Compute assignable role options
  const assignableRoles = currentUserRole ? getAllowedRolesToAssign(currentUserRole) : [];
  const roleOptions: { value: string; label: string }[] = [];

  if (assignableRoles.length > 0) {
    assignableRoles.forEach((r) => {
      roleOptions.push({ value: r.value, label: r.label });
    });
    if (!roleOptions.some((opt) => normalizeRole(opt.value) === normalizeRole(member.role))) {
      roleOptions.unshift({
        value: member.role as string,
        label: getRoleTitle(member.role),
      });
    }
  } else {
    roleOptions.push(
      { value: "SUPERADMIN", label: "Super Admin" },
      { value: "DEAN", label: "Dean" },
      { value: "TEAMLEAD", label: "Team Lead" },
      { value: "TEACHER", label: "Teacher" },
    );
  }

  const handleCancel = () => {
    setFormData({
      name: member.name || "",
      phoneNumber: member.phoneNumber || "",
      employeeId: member.employeeId || "",
      role: member.role,
      accountStatus: initialIsAccountActive ? "ACTIVE" : "DEACTIVATED",
      companyName: member.companyName || "",
      location: member.location || "Philippines",
    });
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showFeedback.error("Full name is required.");
      return;
    }
    if (!formData.phoneNumber.trim()) {
      showFeedback.error("Phone number is required.");
      return;
    }
    if (!formData.employeeId.trim()) {
      showFeedback.error("Employee / Staff ID is required.");
      return;
    }
    if (isExternal && !formData.companyName.trim()) {
      showFeedback.error("Review Center / Organization name is required.");
      return;
    }

    try {
      await updateUserMutation.mutateAsync({
        id: member.id,
        name: formData.name.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        employeeId: formData.employeeId.trim(),
        role: formData.role,
        accountStatus: formData.accountStatus,
        isActive: formData.accountStatus === "ACTIVE",
        companyName: isExternal ? formData.companyName.trim() : undefined,
        location: formData.location.trim() || undefined,
      });

      showFeedback.success("Account information updated successfully.");
      setIsEditing(false);
      onUpdated?.();
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update user account.";
      showFeedback.error(errorMsg);
    }
  };

  return (
    <Frame className="border border-border rounded-xl bg-card overflow-hidden p-0 gap-0">
      <FrameHeader className="border-b border-border/60 pb-3">
        <div className="flex items-center justify-between gap-3">
          <FrameTitle className="text-sm font-semibold flex items-center gap-2">
            <User className="size-4 text-primary" aria-hidden="true" />
            <span>Account</span>
          </FrameTitle>

          {!isEditing ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleStartEdit}
              disabled={isSuperAdminAccount && currentUserRole !== "SUPERADMIN"}
              className="gap-1.5 text-xs font-semibold cursor-pointer"
              aria-label="Edit account information"
            >
              <Pencil className="size-3.5 text-primary" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={updateUserMutation.isPending}
                className="gap-1 text-xs cursor-pointer"
                aria-label="Save changes"
              >
                {updateUserMutation.isPending ? (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Check className="size-3.5" aria-hidden="true" />
                )}
                <span>Save</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={updateUserMutation.isPending}
                className="gap-1 text-xs cursor-pointer"
                aria-label="Cancel editing"
              >
                <X className="size-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            </div>
          )}
        </div>
      </FrameHeader>

      <FramePanel className="p-3">
        <dl className="divide-y divide-border/60">
          {/* Full Name */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 gap-1 items-center sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0 ">
              Full Name
            </dt>
            {isEditing ? (
              <dd className="w-full sm:text-right">
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Full Name"
                  className="text-xs"
                  aria-label="Full Name"
                />
              </dd>
            ) : (
              <dd className="text-sm font-semibold text-foreground text-right">
                {member.name || "—"}
              </dd>
            )}
          </div>

          {/* Phone Number */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              Phone Number
            </dt>
            {isEditing ? (
              <dd className="w-full sm:text-right">
                <Input
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      phoneNumber: e.target.value,
                    }))
                  }
                  placeholder="e.g. 09123456789"
                  className="text-xs font-mono"
                  aria-label="Phone Number"
                />
              </dd>
            ) : (
              <dd className="text-sm font-semibold text-foreground font-mono text-right">
                {member.phoneNumber || "—"}
              </dd>
            )}
          </div>

          {/* Employee ID */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              {isExternal
                ? "Partner / Representative ID"
                : "Employee / Staff ID"}
            </dt>
            {isEditing ? (
              <dd className="w-full sm:text-right">
                <Input
                  value={formData.employeeId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      employeeId: e.target.value,
                    }))
                  }
                  placeholder="e.g. EMP-001"
                  className="text-xs font-mono"
                  aria-label={
                    isExternal
                      ? "Partner / Representative ID"
                      : "Employee / Staff ID"
                  }
                />
              </dd>
            ) : (
              <dd className="text-sm font-semibold text-foreground font-mono text-right">
                {member.employeeId || "—"}
              </dd>
            )}
          </div>

          {/* Assigned Institutional Role */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              Assigned Institutional Role
            </dt>
            {isEditing ? (
              <dd className="w-full flex justify-start sm:justify-end">
                {isExternal ? (
                  <Badge
                    variant="outline"
                    className={cn(
                      "inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-semibold",
                      getRoleBadgeColor(member.role),
                    )}
                  >
                    <Building2 className="size-3" aria-hidden="true" />
                    <span>{roleLabel}</span>
                  </Badge>
                ) : (
                  <Select
                    value={formData.role}
                    onValueChange={(val) =>
                      setFormData((prev) => ({
                        ...prev,
                        role: val as RoleType,
                      }))
                    }
                    disabled={!canEditRole || isSuperAdminAccount}
                  >
                    <SelectTrigger
                      size="sm"
                      className="w-full sm:w-60 text-xs"
                      aria-label="Assigned Institutional Role"
                    >
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent align="end" position="popper">
                      {roleOptions.map((opt) => (
                        <SelectItem
                          key={opt.value}
                          value={opt.value}
                          className="text-xs"
                        >
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </dd>
            ) : (
              <dd className="text-sm font-semibold text-foreground text-right">
                <Badge
                  variant="outline"
                  className={cn(
                    "inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-semibold",
                    getRoleBadgeColor(member.role),
                  )}
                >
                  <Shield className="size-3" aria-hidden="true" />
                  <span>{roleLabel}</span>
                </Badge>
              </dd>
            )}
          </div>

          {/* Account Status */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              Account Status
            </dt>
            {isEditing ? (
              <dd className="w-full flex justify-start sm:justify-end">
                <Select
                  value={formData.accountStatus}
                  onValueChange={(val) =>
                    setFormData((prev) => ({
                      ...prev,
                      accountStatus: val as "ACTIVE" | "DEACTIVATED",
                    }))
                  }
                  disabled={isSuperAdminAccount}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-full sm:w-60 text-xs"
                    aria-label="Account Status"
                  >
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent align="end" position="popper">
                    <SelectItem value="ACTIVE" className="text-xs">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="size-1.5 rounded-full bg-success"
                          aria-hidden="true"
                        />
                        <span>Active</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="DEACTIVATED" className="text-xs">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="size-1.5 rounded-full bg-warning"
                          aria-hidden="true"
                        />
                        <span>Deactivated</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </dd>
            ) : (
              <dd className="text-sm font-semibold text-foreground text-right">
                <Badge
                  variant={
                    initialIsAccountActive ? "success-light" : "warning-light"
                  }
                  className="inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-semibold"
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      initialIsAccountActive ? "bg-success" : "bg-warning",
                    )}
                    aria-hidden="true"
                  />
                  <span>
                    {initialIsAccountActive ? "Active" : "Deactivated"}
                  </span>
                </Badge>
              </dd>
            )}
          </div>

          {/* Review Center / Organization (External only) */}
          {isExternal && (
            <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
              <dt className="text-xs text-muted-foreground font-normal shrink-0">
                Review Center / Organization
              </dt>
              {isEditing ? (
                <dd className="w-full sm:w-64 sm:text-right">
                  <Input
                    value={formData.companyName}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        companyName: e.target.value,
                      }))
                    }
                    placeholder="Organization Name"
                    className="text-xs"
                    aria-label="Review Center / Organization"
                  />
                </dd>
              ) : (
                <dd
                  className="text-sm font-semibold text-foreground truncate text-right max-w-full sm:max-w-xs"
                  title={member.companyName}
                >
                  {member.companyName || "—"}
                </dd>
              )}
            </div>
          )}

          {/* Location */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              Location
            </dt>
            {isEditing ? (
              <dd className="w-full m:text-right">
                <Input
                  value={formData.location}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      location: e.target.value,
                    }))
                  }
                  placeholder="e.g. Philippines"
                  className="text-xs"
                  aria-label="Location"
                />
              </dd>
            ) : (
              <dd className="text-sm font-semibold text-foreground text-right">
                {member.location || "Philippines"}
              </dd>
            )}
          </div>

          {/* Date Registered (Read-only metadata) */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              Date Registered
            </dt>
            <dd className="text-sm font-semibold text-foreground text-right">
              {formatDateDisplay(member.createdAt)}
            </dd>
          </div>

          {/* Last Login Activity (Read-only metadata) */}
          <div className="py-2.5 sm:py-3 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-1 sm:gap-4">
            <dt className="text-xs text-muted-foreground font-normal shrink-0">
              Last Login Activity
            </dt>
            <dd className="text-sm font-semibold text-foreground text-right">
              {formatDateTimeDisplay(member.lastActiveAt)}
            </dd>
          </div>
        </dl>
      </FramePanel>
    </Frame>
  );
}

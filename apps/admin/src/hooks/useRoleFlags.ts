import useAuth from "./useAuth";

export interface RoleFlags {
  isSuperAdmin: boolean;
  isDean: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isTeamLead: boolean;
  isReviewCenter: boolean;
  isDeanOrSuperAdmin: boolean;
  isAdminOrSuperAdmin: boolean;
  isStaff: boolean;
  canManageSchedules: boolean;
  canCreateSchedules: boolean;
}

export function getRoleFlags(role?: string | number): RoleFlags {
  const isSuperAdmin = role === "SUPERADMIN";
  const isDean = role === "DEAN";
  const isAdmin = isDean; // backward compatibility
  const isTeacher = role === "TEACHER";
  const isTeamLead = role === "TEAMLEAD";
  const isReviewCenter = role === "REVIEWCENTER" || role === "EXTERNAL";
  const isDeanOrSuperAdmin = isSuperAdmin || isDean;
  const isStaff = isSuperAdmin || isDean || isTeamLead;
  const canManageSchedules =
    isSuperAdmin || isDean || isTeamLead || isTeacher;

  return {
    isSuperAdmin,
    isDean,
    isAdmin,
    isTeacher,
    isTeamLead,
    isReviewCenter,
    isDeanOrSuperAdmin,
    isAdminOrSuperAdmin: isDeanOrSuperAdmin,
    isStaff,
    canManageSchedules,
    canCreateSchedules: canManageSchedules,
  };
}

export function useRoleFlags() {
  const { auth } = useAuth();
  const currentUser = (auth as any)?.data?.user || (auth as any)?.user;
  const userRole = currentUser?.role as string | undefined;

  const flags = getRoleFlags(userRole);

  const rawHandled =
    currentUser?.handledCategories ||
    currentUser?.handledSubjects ||
    currentUser?.assignedSubjects ||
    currentUser?.subjects ||
    [];

  const handledCategories: Array<{ id: string; name: string }> = Array.isArray(rawHandled)
    ? rawHandled.map((cat: any) => {
        if (typeof cat === "string") return { id: cat, name: cat };
        return {
          id: String(cat.id || cat._id || ""),
          name: String(cat.name || cat.title || ""),
        };
      })
    : [];

  const rawHandledIds =
    currentUser?.handledCategoryIds ||
    currentUser?.handledSubjectIds ||
    currentUser?.assignedSubjectIds ||
    [];

  const handledCategoryIds: string[] =
    Array.isArray(rawHandledIds) && rawHandledIds.length > 0
      ? rawHandledIds.map((id: any) =>
          typeof id === "object" && id !== null ? String(id.id || id._id || "") : String(id)
        )
      : handledCategories.map((cat) => cat.id).filter(Boolean);

  const isSubjectAssigned = (categoryIdOrName?: string): boolean => {
    if (!categoryIdOrName) return false;
    if (flags.isAdminOrSuperAdmin || flags.isTeamLead) return true;

    const target = String(categoryIdOrName).trim().toLowerCase();

    // 1. Direct ID match
    const idMatch = handledCategoryIds.some(
      (id) => String(id).trim().toLowerCase() === target
    );
    if (idMatch) return true;

    // 2. Direct name or category object match
    return handledCategories.some(
      (cat) =>
        String(cat.id).trim().toLowerCase() === target ||
        String(cat.name).trim().toLowerCase() === target
    );
  };

  return {
    currentUser,
    userRole,
    handledCategories,
    handledCategoryIds,
    isSubjectAssigned,
    ...flags,
  };
}

export default useRoleFlags;

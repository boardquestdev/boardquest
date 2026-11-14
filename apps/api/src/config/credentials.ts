/**
 * Standardized Super Admin & System Credentials Configuration
 *
 * Configurable credentials and defaults for the system Super Admin.
 * Strictly driven by environment variables without hardcoded fallbacks.
 */

export interface SuperAdminCredentialsConfig {
  id: string;
  employeeId: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  name: string;
  phoneNumber: string;
  role: "SUPERADMIN";
  location: string;
  avatarUrl?: string | null;
  accountStatus: "ACTIVE" | "DEACTIVATED";
  isActive: boolean;
}

export interface SuperAdminProfile {
  id: string;
  employeeId: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "SUPERADMIN";
  phoneNumber: string;
  location: string;
  avatarUrl?: string | null;
  accountStatus: "ACTIVE" | "DEACTIVATED";
  isActive: boolean;
  lastActiveAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Standardized Super Admin & System Credentials Configuration
 *
 * Driven strictly by environment variables (SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, etc.).
 * No sensitive hardcoded fallback strings.
 */
export const superAdminCredentials: SuperAdminCredentialsConfig = {
  get id(): string {
    return (process.env.SUPERADMIN_DEFAULT_ID || process.env.SUPERADMIN_ID || "").trim();
  },
  get employeeId(): string {
    return (process.env.SUPERADMIN_EMPLOYEE_ID || "").trim();
  },
  get email(): string {
    return (process.env.SUPERADMIN_EMAIL || "").trim();
  },
  get password(): string {
    return process.env.SUPERADMIN_PASSWORD || "";
  },
  get firstName(): string {
    return (process.env.SUPERADMIN_FIRSTNAME || "").trim();
  },
  get lastName(): string {
    return (process.env.SUPERADMIN_LASTNAME || "").trim();
  },
  get name(): string {
    const fullName = [
      process.env.SUPERADMIN_FIRSTNAME,
      process.env.SUPERADMIN_LASTNAME,
    ]
      .filter(Boolean)
      .map((s) => String(s).trim())
      .filter(Boolean)
      .join(" ");

    return fullName || (process.env.SUPERADMIN_NAME || "").trim();
  },
  get phoneNumber(): string {
    return (process.env.SUPERADMIN_PHONE_NUMBER || "").trim();
  },
  role: "SUPERADMIN",
  get location(): string {
    return (process.env.SUPERADMIN_LOCATION || "").trim();
  },
  avatarUrl: null,
  accountStatus: "ACTIVE",
  isActive: true,
};

/**
 * Returns a sanitized Super Admin profile without sensitive fields (password).
 */
export function getSuperAdminProfile(): SuperAdminProfile {
  return {
    id: superAdminCredentials.id,
    employeeId: superAdminCredentials.employeeId,
    name: superAdminCredentials.name,
    firstName: superAdminCredentials.firstName,
    lastName: superAdminCredentials.lastName,
    email: superAdminCredentials.email,
    role: superAdminCredentials.role,
    phoneNumber: superAdminCredentials.phoneNumber,
    location: superAdminCredentials.location,
    avatarUrl: superAdminCredentials.avatarUrl ?? null,
    accountStatus: "ACTIVE",
    isActive: true,
    lastActiveAt: new Date(),
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date(),
  };
}

/**
 * Check whether a given identifier (ID or email) matches the Super Admin.
 */
export function isSuperAdmin(identifier?: string | null): boolean {
  if (!identifier) return false;
  const normalized = identifier.trim().toLowerCase();
  const adminId = superAdminCredentials.id;
  const adminEmail = superAdminCredentials.email
    ? superAdminCredentials.email.trim().toLowerCase()
    : "";

  return Boolean(
    (adminId && identifier.trim() === adminId) ||
    (adminEmail && normalized === adminEmail)
  );
}

export default superAdminCredentials;

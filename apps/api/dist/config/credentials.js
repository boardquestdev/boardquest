/**
 * Standardized Super Admin & System Credentials Configuration
 *
 * Configurable credentials and defaults for the system Super Admin.
 * Strictly driven by environment variables without hardcoded fallbacks.
 */
/**
 * Standardized Super Admin & System Credentials Configuration
 *
 * Driven strictly by environment variables (SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, etc.).
 * No sensitive hardcoded fallback strings.
 */
export const superAdminCredentials = {
    get id() {
        return (process.env.SUPERADMIN_DEFAULT_ID || process.env.SUPERADMIN_ID || "").trim();
    },
    get employeeId() {
        return (process.env.SUPERADMIN_EMPLOYEE_ID || "").trim();
    },
    get email() {
        return (process.env.SUPERADMIN_EMAIL || "").trim();
    },
    get password() {
        return process.env.SUPERADMIN_PASSWORD || "";
    },
    get firstName() {
        return (process.env.SUPERADMIN_FIRSTNAME || "").trim();
    },
    get lastName() {
        return (process.env.SUPERADMIN_LASTNAME || "").trim();
    },
    get name() {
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
    get phoneNumber() {
        return (process.env.SUPERADMIN_PHONE_NUMBER || "").trim();
    },
    role: "SUPERADMIN",
    get location() {
        return (process.env.SUPERADMIN_LOCATION || "").trim();
    },
    avatarUrl: null,
    accountStatus: "ACTIVE",
    isActive: true,
};
/**
 * Returns a sanitized Super Admin profile without sensitive fields (password).
 */
export function getSuperAdminProfile() {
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
export function isSuperAdmin(identifier) {
    if (!identifier)
        return false;
    const normalized = identifier.trim().toLowerCase();
    const adminId = superAdminCredentials.id;
    const adminEmail = superAdminCredentials.email
        ? superAdminCredentials.email.trim().toLowerCase()
        : "";
    return Boolean((adminId && identifier.trim() === adminId) ||
        (adminEmail && normalized === adminEmail));
}
export default superAdminCredentials;

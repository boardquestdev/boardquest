import prisma from "../prisma";
import { hashedPassword } from "../../utils/hash";
import { superAdminCredentials } from "../../config/credentials";
let cachedSuperAdmin = null;
let inFlightBootstrap = null;
export function resetSuperAdminBootstrapCache() {
    cachedSuperAdmin = null;
    inFlightBootstrap = null;
}
export async function ensureSuperAdminExists() {
    const isTest = process.env.NODE_ENV === "test";
    if (!isTest && cachedSuperAdmin) {
        return cachedSuperAdmin;
    }
    if (!isTest && inFlightBootstrap) {
        return inFlightBootstrap;
    }
    const runBootstrap = async () => {
        const { id, employeeId, email, password, firstName, lastName, name, phoneNumber, role, location, } = superAdminCredentials;
        try {
            // 1. Check if a Super Admin account already exists in the database
            const orConditions = [{ role: "SUPERADMIN" }];
            if (id && id.trim()) {
                orConditions.push({ id: id.trim() });
            }
            if (email && email.trim()) {
                orConditions.push({ email: email.trim().toLowerCase() });
            }
            const existing = await prisma.adminUser.findFirst({
                where: {
                    OR: orConditions,
                },
            });
            if (existing) {
                if (!isTest)
                    cachedSuperAdmin = existing;
                return existing;
            }
            // 2. Validate that required environment variables exist before creating the Super Admin
            const missingVars = [];
            if (!email || !email.trim())
                missingVars.push("SUPERADMIN_EMAIL");
            if (!password || !password.trim())
                missingVars.push("SUPERADMIN_PASSWORD");
            if (!employeeId || !employeeId.trim())
                missingVars.push("SUPERADMIN_EMPLOYEE_ID");
            if (!phoneNumber || !phoneNumber.trim())
                missingVars.push("SUPERADMIN_PHONE_NUMBER");
            if (!name || !name.trim()) {
                missingVars.push("SUPERADMIN_FIRSTNAME and SUPERADMIN_LASTNAME (or SUPERADMIN_NAME)");
            }
            if (missingVars.length > 0) {
                console.warn(`⚠️ [Bootstrap] Super Admin account not found and cannot be created. Missing required environment variables: ${missingVars.join(", ")}`);
                return null;
            }
            // 3. Hash password and create Super Admin account
            const hash = await hashedPassword(password);
            const createData = {
                employeeId: employeeId.trim(),
                name: name.trim(),
                firstName: firstName?.trim() || null,
                lastName: lastName?.trim() || null,
                email: email.trim().toLowerCase(),
                password: hash,
                role: role || "SUPERADMIN",
                phoneNumber: phoneNumber.trim(),
                location: location?.trim() || "Philippines",
                accountStatus: "ACTIVE",
                isActive: true,
            };
            if (id && id.trim()) {
                createData.id = id.trim();
            }
            const newSuperAdmin = await prisma.adminUser.create({
                data: createData,
            });
            console.log("⚡ [Bootstrap] Successfully created Super Admin account in database (Email:", newSuperAdmin.email, ")");
            if (!isTest)
                cachedSuperAdmin = newSuperAdmin;
            return newSuperAdmin;
        }
        catch (error) {
            console.error("❌ [Bootstrap] Error creating Super Admin account:", error?.message || error);
            return null;
        }
    };
    if (isTest) {
        return runBootstrap();
    }
    inFlightBootstrap = runBootstrap().finally(() => {
        inFlightBootstrap = null;
    });
    return inFlightBootstrap;
}

import { ApiError } from "../../utils/apiError";
import { hashedPassword, verifyPassword } from "../../utils/hash";
import { signJWT, verifyJWT } from "../../utils/jwt.utils";
import { sendPasswordResetEmail } from "../mail.service";
import prisma from "../prisma";
import { ensureSuperAdminExists } from "./bootstrap.service";
import { superAdminCredentials, getSuperAdminProfile, isSuperAdmin, } from "../../config/credentials";
import { z } from "zod";
/*

addNewAdminUser = Functionality for super admin to send sign up link to new admin users

*/
export const addNewAdminUserSchema = z.object({
    employeeId: z.string().min(1, "Employee ID is required"),
    email: z.string().email("Invalid email"),
    role: z.enum(["SUPERADMIN", "DEAN", "TEAMLEAD", "TEACHER"], "Role required"),
});
// Alias for backward compatibility
export const addNewAdminUser = addNewAdminUserSchema;
export const createAdminUserSchema = z
    .object({
    employeeId: z.string().min(1, "Employee ID is required"),
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string().email("Invalid email"),
    role: z.enum(["SUPERADMIN", "DEAN", "TEAMLEAD", "TEACHER"], "Role required"),
    phoneNumber: z.string().min(10, "Phone number must be at least 11 digits"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z
        .string()
        .min(6, "Confirm Password must be at least 6 characters"),
})
    .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
})
    .refine((data) => Boolean((data.name && data.name.trim().length > 0) ||
    (data.firstName && data.firstName.trim().length > 0) ||
    (data.lastName && data.lastName.trim().length > 0)), {
    message: "First name and last name, or full name, are required",
});
export const loginSchema = z.object({
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password is required"),
});
export const forgotPasswordSchema = z.object({
    email: z.string().email("Invalid email address"),
});
export const resetPasswordSchema = z
    .object({
    token: z.string().min(1, "Reset token is required"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm Password is required"),
})
    .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
});
export const createReviewCenterRepUserSchema = z
    .object({
    employeeId: z.string().min(1, "Employee ID is required"),
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email"),
    companyName: z.string().min(1, "Company Name is required"),
    phoneNumber: z.string().min(11, "Phone number must be at least 11 digits"),
    password: z.string().min(12, "Password must be at least 12 characters"),
    confirmPassword: z
        .string()
        .min(12, "Confirm Password must be at least 12 characters"),
})
    .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
});
export const firstLoginSetupSchema = z
    .object({
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
    confirmPassword: z.string().min(8, "Confirm Password is required"),
    acceptedTerms: z.boolean().refine((val) => val === true, {
        message: "You must accept the Terms and Conditions to proceed.",
    }),
    acceptedPrivacyPolicy: z.boolean().refine((val) => val === true, {
        message: "You must acknowledge and consent to the Data Privacy Act of 2012 to proceed.",
    }),
    firstName: z.string().trim().optional(),
    middleName: z.string().trim().optional(),
    lastName: z.string().trim().optional(),
    phoneNumber: z.string().trim().optional(),
    employeeId: z.string().trim().optional(),
})
    .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});
export class AuthService {
    db;
    constructor(db = prisma) {
        this.db = db;
    }
    async login(data) {
        const parsed = loginSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten().fieldErrors;
            throw new ApiError(400, "Email or Password is not valid", [
                JSON.stringify(errors),
            ]);
        }
        const { email, password } = parsed.data;
        // Environment Super Admin check (Bypasses database storage completely or uses seeded Super Admin)
        const inputIdent = email.trim().toLowerCase();
        const adminEmail = superAdminCredentials.email ? superAdminCredentials.email.trim().toLowerCase() : "";
        if (superAdminCredentials.password &&
            adminEmail &&
            inputIdent === adminEmail) {
            if (password !== superAdminCredentials.password) {
                throw new ApiError(401, "Invalid email or password");
            }
            const dbSuperAdmin = await ensureSuperAdminExists();
            if (dbSuperAdmin) {
                return {
                    id: dbSuperAdmin.id,
                    employeeId: dbSuperAdmin.employeeId || superAdminCredentials.employeeId,
                    email: dbSuperAdmin.email,
                    name: dbSuperAdmin.name,
                    role: "SUPERADMIN",
                    phoneNumber: dbSuperAdmin.phoneNumber || superAdminCredentials.phoneNumber,
                    location: "Main HQ",
                    notificationPreferences: dbSuperAdmin.notificationPreferences || {
                        emailNotifications: true,
                        securityAlerts: true,
                        weeklyDigest: false,
                    },
                    accountStatus: "ACTIVE",
                    isActive: true,
                    mustChangePassword: false,
                    termsAcceptedAt: new Date(0),
                    lastActiveAt: new Date(),
                    createdAt: dbSuperAdmin.createdAt,
                    updatedAt: dbSuperAdmin.updatedAt,
                };
            }
            return {
                ...getSuperAdminProfile(),
                mustChangePassword: false,
                termsAcceptedAt: new Date(0),
            };
        }
        const user = await this.db.adminUser.findUnique({
            where: { email },
            select: {
                password: true,
                id: true,
                employeeId: true,
                email: true,
                name: true,
                role: true,
                phoneNumber: true,
                avatarUrl: true,
                location: true,
                notificationPreferences: true,
                accountStatus: true,
                isActive: true,
                mustChangePassword: true,
                termsAcceptedAt: true,
                lastActiveAt: true,
                createdAt: true,
                updatedAt: true,
                handledSubjectIds: true,
                handledSubjects: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        if (!user) {
            const isRep = await this.db.reviewCenterRepresentativeUser.findUnique({
                where: { email },
            });
            if (isRep) {
                throw new ApiError(403, "External Review Center accounts cannot access the admin management portal. Please log in via the Review Center portal.");
            }
            throw new ApiError(401, "Invalid email or password");
        }
        const isValid = (await verifyPassword(user.password, password)) ||
            user.password === password;
        if (!isValid) {
            throw new ApiError(401, "Invalid email or password");
        }
        // Auto-migrate legacy plaintext password to secure argon2 hash
        if (user.password === password) {
            const hashed = await hashedPassword(password);
            await this.db.adminUser.update({
                where: { id: user.id },
                data: { password: hashed },
            }).catch((err) => console.warn("Failed to auto-upgrade admin password hash:", err));
        }
        const accountStatus = user.accountStatus;
        if (accountStatus === "DEACTIVATED") {
            throw new ApiError(403, "Your account has been deactivated. Please contact your administrator for assistance.");
        }
        await this.db.adminUser.update({
            where: { id: user.id },
            data: {
                isActive: true,
                lastActiveAt: new Date(),
            },
        });
        const { password: _password, ...sanitizeUser } = user;
        const isFacultyRole = ["DEAN", "TEAMLEAD", "TEACHER"].includes(String(user.role).toUpperCase());
        const mustChangePassword = isFacultyRole
            ? user.mustChangePassword !== false
            : false;
        return {
            ...sanitizeUser,
            handledCategoryIds: sanitizeUser.handledSubjectIds || [],
            handledCategories: sanitizeUser.handledSubjects || [],
            mustChangePassword,
            termsAcceptedAt: user.termsAcceptedAt || null,
            notificationPreferences: sanitizeUser.notificationPreferences || {
                emailNotifications: true,
                securityAlerts: true,
                weeklyDigest: false,
            },
            accountStatus,
            isActive: true,
        };
    }
    async createNewAdminUser(data) {
        const parsed = addNewAdminUserSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten();
            throw new ApiError(400, "Email or Password is not valid", [
                JSON.stringify(errors),
            ]);
        }
        //sends email with sign up link to the new admin user
    }
    createNewStudent() { }
    createNewPartner() { }
    async signupAdmin(data) {
        const parsed = createAdminUserSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten();
            throw new ApiError(400, "Email or Password is not valid", [
                JSON.stringify(errors),
            ]);
        }
        const { employeeId, name: rawName, firstName: rawFirst, lastName: rawLast, email, role, phoneNumber, password, } = parsed.data;
        let firstName = rawFirst?.trim() || "";
        let lastName = rawLast?.trim() || "";
        let name = rawName?.trim() || "";
        if (!name && (firstName || lastName)) {
            name = [firstName, lastName].filter(Boolean).join(" ").trim();
        }
        else if (name && !firstName && !lastName) {
            const parts = name.split(" ");
            firstName = parts[0] || "";
            lastName = parts.slice(1).join(" ") || "";
        }
        else if (firstName && lastName && !name) {
            name = `${firstName} ${lastName}`.trim();
        }
        if (role === "SUPERADMIN") {
            throw new ApiError(403, "Creating Super Admin accounts via public registration is not permitted");
        }
        const existingUser = await this.db.adminUser.findFirst({
            where: { OR: [{ email }, { employeeId }] },
        });
        if (existingUser) {
            throw new ApiError(409, "Email already in use");
        }
        const hash = await hashedPassword(password);
        const user = await this.db.adminUser.create({
            data: {
                employeeId,
                email,
                name: name || "Admin User",
                firstName: firstName || undefined,
                lastName: lastName || undefined,
                role,
                phoneNumber,
                password: hash,
                mustChangePassword: true,
            },
            select: {
                id: true,
                email: true,
                name: true,
                firstName: true,
                lastName: true,
            },
        });
        return user;
    }
    async signupReviewCenterRep(data) {
        const parsed = createReviewCenterRepUserSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten();
            throw new ApiError(400, "Email or Password is not valid", [
                JSON.stringify(errors),
            ]);
        }
        // SEND SIGN UP LINK TO REVIEW CENTER REPRESENTATIVE
    }
    async forgotPassword(data) {
        const parsed = forgotPasswordSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten();
            throw new ApiError(400, "Valid email address is required", [
                JSON.stringify(errors),
            ]);
        }
        const { email } = parsed.data;
        const user = await this.db.adminUser.findUnique({ where: { email } });
        if (!user) {
            console.log(`\n[AuthService] Password reset requested for: ${email}`);
            console.log(`⚠️  User with email "${email}" was NOT found in the database. No email sent.`);
        }
        else {
            console.log(`\n[AuthService] Password reset requested for: ${email} (User: ${user.name})`);
            // Cryptographically bind token to current password hash slice (-12) and strictly 5 minutes expiry
            const resetToken = signJWT({
                id: user.id,
                email: user.email,
                type: "password_reset",
                sig: user.password ? user.password.slice(-12) : undefined,
            }, "5m");
            await sendPasswordResetEmail({
                toEmail: user.email,
                resetToken,
                userName: user.name,
            });
        }
        return {
            message: "If an account with that email exists, password reset instructions have been sent.",
        };
    }
    async verifyResetToken(token) {
        if (!token) {
            throw new ApiError(400, "Password reset token is required");
        }
        const { payload, expired } = verifyJWT(token);
        if (expired || !payload) {
            throw new ApiError(400, "This password reset link has expired (links are valid for 5 minutes). Please request a new one.");
        }
        const tokenPayload = payload;
        if (tokenPayload.type !== "password_reset") {
            throw new ApiError(400, "Invalid password reset token type");
        }
        const user = await this.db.adminUser.findUnique({
            where: { id: tokenPayload.id },
        });
        if (!user) {
            throw new ApiError(404, "User account not found");
        }
        // Single-use check: if password was already changed/reset, current hash slice won't match
        if (tokenPayload.sig && tokenPayload.sig !== user.password.slice(-12)) {
            throw new ApiError(400, "This password reset link has already been used. Please request a new reset email.");
        }
        return {
            valid: true,
            email: user.email,
            name: user.name,
        };
    }
    async resetPassword(data) {
        const parsed = resetPasswordSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten();
            throw new ApiError(400, "Validation failed", [JSON.stringify(errors)]);
        }
        const { token, newPassword } = parsed.data;
        const { payload, expired } = verifyJWT(token);
        if (expired || !payload) {
            throw new ApiError(400, "This password reset link has expired (links are valid for 5 minutes). Please request a new one.");
        }
        const tokenPayload = payload;
        if (tokenPayload.type !== "password_reset") {
            throw new ApiError(400, "Invalid password reset token type");
        }
        const user = await this.db.adminUser.findUnique({
            where: { id: tokenPayload.id },
        });
        if (!user) {
            throw new ApiError(404, "User account not found");
        }
        // Single-use check: if password was already changed/reset
        if (tokenPayload.sig && tokenPayload.sig !== user.password.slice(-12)) {
            throw new ApiError(400, "This password reset link has already been used. Please request a new reset email.");
        }
        const hash = await hashedPassword(newPassword);
        await this.db.adminUser.update({
            where: { id: user.id },
            data: { password: hash },
        });
        return { message: "Password has been reset successfully." };
    }
    async updateProfile(userId, data) {
        if (isSuperAdmin(userId)) {
            const superAdmin = await ensureSuperAdminExists();
            if (!superAdmin) {
                throw new ApiError(404, "Super Admin account not found");
            }
            const updateData = {};
            if (data.name)
                updateData.name = data.name;
            if (data.email)
                updateData.email = data.email;
            if (data.phoneNumber !== undefined)
                updateData.phoneNumber = data.phoneNumber;
            if (data.avatarUrl !== undefined)
                updateData.avatarUrl = data.avatarUrl;
            if (data.notificationPreferences !== undefined) {
                updateData.notificationPreferences = data.notificationPreferences;
            }
            if (data.password) {
                updateData.password = await hashedPassword(data.password);
            }
            const updated = await this.db.adminUser.update({
                where: { id: superAdmin.id },
                data: updateData,
            });
            const { password, ...sanitized } = updated;
            if (!sanitized.notificationPreferences) {
                sanitized.notificationPreferences = {
                    emailNotifications: true,
                    securityAlerts: true,
                    weeklyDigest: false,
                };
            }
            return sanitized;
        }
        const user = await this.db.adminUser.findUnique({ where: { id: userId } });
        if (!user) {
            throw new ApiError(404, "User account not found");
        }
        const updateData = {};
        if (data.name)
            updateData.name = data.name;
        if (data.email)
            updateData.email = data.email;
        if (data.phoneNumber !== undefined)
            updateData.phoneNumber = data.phoneNumber;
        if (data.avatarUrl !== undefined)
            updateData.avatarUrl = data.avatarUrl;
        if (data.notificationPreferences !== undefined) {
            updateData.notificationPreferences = data.notificationPreferences;
        }
        if (data.employeeId !== undefined && data.employeeId.trim()) {
            const trimmedId = data.employeeId.trim();
            if (trimmedId !== user.employeeId) {
                const existing = await this.db.adminUser.findFirst({
                    where: {
                        employeeId: trimmedId,
                        NOT: { id: userId },
                    },
                });
                if (existing) {
                    throw new ApiError(400, "Employee ID is already in use by another account.");
                }
            }
            updateData.employeeId = trimmedId;
        }
        if (data.password) {
            updateData.password = await hashedPassword(data.password);
            updateData.mustChangePassword = false;
        }
        const updated = await this.db.adminUser.update({
            where: { id: userId },
            data: updateData,
        });
        const { password, ...sanitized } = updated;
        if (!sanitized.notificationPreferences) {
            sanitized.notificationPreferences = {
                emailNotifications: true,
                securityAlerts: true,
                weeklyDigest: false,
            };
        }
        return sanitized;
    }
    async firstLoginSetup(userId, data) {
        const parsed = firstLoginSetupSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten().fieldErrors;
            const firstErrorMessage = Object.values(errors).flat()[0] || "Validation failed";
            throw new ApiError(400, firstErrorMessage, [JSON.stringify(errors)]);
        }
        let user = await this.db.adminUser.findUnique({
            where: { id: userId },
        });
        let isExternal = false;
        if (!user) {
            user = await this.db.reviewCenterRepresentativeUser.findUnique({
                where: { id: userId },
            });
            if (user) {
                isExternal = true;
            }
        }
        if (!user) {
            throw new ApiError(404, "User account not found");
        }
        const role = String(user.role).toUpperCase();
        if (!["DEAN", "TEAMLEAD", "TEACHER", "REVIEWCENTER", "EXTERNAL"].includes(role)) {
            throw new ApiError(403, "First-login setup is not required for this role");
        }
        const isSameAsCurrent = await verifyPassword(user.password, parsed.data.password);
        if (isSameAsCurrent || user.password === parsed.data.password) {
            throw new ApiError(400, "New password must be different from your current temporary password");
        }
        const hash = await hashedPassword(parsed.data.password);
        const now = new Date();
        const { firstName, middleName, lastName, phoneNumber, employeeId, } = parsed.data;
        const dataToUpdate = {
            password: hash,
            mustChangePassword: false,
            termsAcceptedAt: now,
            lastActiveAt: now,
        };
        if (firstName || lastName) {
            const parts = [firstName, middleName, lastName].filter(Boolean);
            dataToUpdate.name = parts.join(" ").trim();
            if (firstName)
                dataToUpdate.firstName = firstName;
            if (lastName)
                dataToUpdate.lastName = lastName;
        }
        if (phoneNumber && phoneNumber.trim() && phoneNumber.trim() !== "N/A") {
            if (isExternal) {
                dataToUpdate.phonenumber = phoneNumber.trim();
            }
            else {
                dataToUpdate.phoneNumber = phoneNumber.trim();
            }
        }
        if (employeeId && employeeId.trim()) {
            const cleanEmpId = employeeId.trim();
            if (!isExternal) {
                const existingEmp = await this.db.adminUser.findFirst({
                    where: {
                        employeeId: cleanEmpId,
                        id: { not: userId },
                    },
                });
                if (existingEmp) {
                    throw new ApiError(409, "Employee ID is already in use by another account");
                }
            }
            else {
                const existingRep = await this.db.reviewCenterRepresentativeUser.findFirst({
                    where: {
                        employeeId: cleanEmpId,
                        id: { not: userId },
                    },
                });
                if (existingRep) {
                    throw new ApiError(409, "Partner ID is already in use by another account");
                }
            }
            dataToUpdate.employeeId = cleanEmpId;
        }
        if (isExternal) {
            const updatedRep = await this.db.reviewCenterRepresentativeUser.update({
                where: { id: userId },
                data: dataToUpdate,
            });
            const { password: _p, ...sanitized } = updatedRep;
            return {
                ...sanitized,
                role: "EXTERNAL",
                phoneNumber: updatedRep.phonenumber,
                mustChangePassword: false,
                termsAcceptedAt: now,
            };
        }
        const updatedUser = await this.db.adminUser.update({
            where: { id: userId },
            data: dataToUpdate,
            select: {
                id: true,
                employeeId: true,
                email: true,
                name: true,
                firstName: true,
                lastName: true,
                role: true,
                phoneNumber: true,
                avatarUrl: true,
                location: true,
                accountStatus: true,
                isActive: true,
                mustChangePassword: true,
                termsAcceptedAt: true,
                handledSubjectIds: true,
                notificationPreferences: true,
            },
        });
        return {
            ...updatedUser,
            mustChangePassword: false,
            termsAcceptedAt: now,
        };
    }
    async acceptTerms(userId) {
        const user = await this.db.adminUser.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new ApiError(404, "User account not found");
        }
        const now = new Date();
        const updated = await this.db.adminUser.update({
            where: { id: userId },
            data: {
                termsAcceptedAt: now,
            },
            select: {
                id: true,
                employeeId: true,
                email: true,
                name: true,
                role: true,
                termsAcceptedAt: true,
                mustChangePassword: true,
            },
        });
        return updated;
    }
}
export const authService = new AuthService();
export const login = authService.login.bind(authService);
export const createNewAdminUser = authService.createNewAdminUser.bind(authService);
export const createNewStudent = authService.createNewStudent.bind(authService);
export const createNewPartner = authService.createNewPartner.bind(authService);
export const signupAdmin = authService.signupAdmin.bind(authService);
export const signupReviewCenterRep = authService.signupReviewCenterRep.bind(authService);
export const forgotPassword = authService.forgotPassword.bind(authService);
export const verifyResetToken = authService.verifyResetToken.bind(authService);
export const resetPassword = authService.resetPassword.bind(authService);
export const updateProfile = authService.updateProfile.bind(authService);
export const firstLoginSetup = authService.firstLoginSetup.bind(authService);
export const acceptTerms = authService.acceptTerms.bind(authService);

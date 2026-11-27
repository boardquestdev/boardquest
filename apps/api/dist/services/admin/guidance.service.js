import prisma from "../../services/prisma";
import { ApiError } from "../../utils/apiError";
import { GuidanceStatus, Role } from "../../types/prisma.types";
import { createNotification } from "./notification.service";
import { sendAdvisorOutreachEmail } from "../mail.service";
import { computeStudentOption2Standing, resolveNameAndInitials } from "../shared/studentMetrics.engine";
import { isSuperAdmin, getSuperAdminProfile } from "../../config/credentials";
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
export async function fetchAdminUserMap(adminIds) {
    const map = new Map();
    const uniqueIds = Array.from(new Set(adminIds.filter((id) => Boolean(id))));
    if (uniqueIds.length === 0)
        return map;
    const validObjectIds = uniqueIds.filter((id) => OBJECT_ID_RE.test(id));
    if (validObjectIds.length > 0 && prisma.adminUser?.findMany) {
        try {
            const admins = await prisma.adminUser.findMany({
                where: { id: { in: validObjectIds } },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    employeeId: true,
                },
            });
            for (const admin of admins || []) {
                if (admin?.id) {
                    map.set(admin.id, admin);
                }
            }
        }
        catch {
            // Fallback to map entries resolved below
        }
    }
    for (const id of uniqueIds) {
        if (!map.has(id) && isSuperAdmin(id)) {
            const superProfile = getSuperAdminProfile();
            if (superProfile) {
                map.set(id, {
                    id: superProfile.id,
                    name: superProfile.name,
                    email: superProfile.email,
                    role: superProfile.role,
                    employeeId: superProfile.employeeId,
                });
            }
        }
    }
    return map;
}
async function fetchStudentMap(studentIds, includeExamResults = false) {
    const map = new Map();
    const uniqueIds = Array.from(new Set(studentIds.filter((id) => typeof id === "string" && OBJECT_ID_RE.test(id))));
    if (uniqueIds.length === 0)
        return map;
    const students = await prisma.user.findMany({
        where: { id: { in: uniqueIds } },
        select: {
            id: true,
            name: true,
            email: true,
            level: true,
            xp: true,
            avatarUrl: true,
            ...(includeExamResults ? { examResults: true } : {}),
        },
    });
    for (const student of students || []) {
        if (student?.id) {
            map.set(student.id, student);
        }
    }
    return map;
}
/**
 * Resolves student, advisor, and assigner relations in-memory so orphaned MongoDB
 * ObjectId references return null instead of crashing Prisma non-null includes.
 */
async function hydrateGuidanceAssignments(assignments, options = {}) {
    if (!Array.isArray(assignments) || assignments.length === 0)
        return [];
    const [studentMap, adminMap] = await Promise.all([
        fetchStudentMap(assignments.map((a) => a.studentId), Boolean(options.includeExamResults)),
        fetchAdminUserMap(assignments.flatMap((a) => [a.advisorId, a.assignedById])),
    ]);
    const hydrated = assignments.map((a) => ({
        ...a,
        student: a.studentId ? studentMap.get(a.studentId) ?? null : null,
        advisor: a.advisorId ? adminMap.get(a.advisorId) ?? null : null,
        assignedBy: a.assignedById ? adminMap.get(a.assignedById) ?? null : null,
    }));
    if (options.dropMissingStudents) {
        return hydrated.filter((a) => a.student !== null);
    }
    return hydrated;
}
async function hydrateOutreachLogs(logs) {
    if (!Array.isArray(logs) || logs.length === 0)
        return [];
    const [studentMap, adminMap] = await Promise.all([
        fetchStudentMap(logs.map((l) => l.studentId)),
        fetchAdminUserMap(logs.map((l) => l.advisorId)),
    ]);
    return logs.map((log) => ({
        ...log,
        student: log.studentId ? studentMap.get(log.studentId) ?? null : null,
        advisor: log.advisorId ? adminMap.get(log.advisorId) ?? null : null,
    }));
}
export const bulkCreateGuidanceAssignments = async (assignedById, payload, creatorRole) => {
    if (creatorRole !== Role.SUPERADMIN &&
        creatorRole !== Role.DEAN &&
        creatorRole !== Role.TEAMLEAD) {
        throw new ApiError(403, "Only Superadmin, Dean, and Team Lead users can assign students to advisors.");
    }
    const { studentIds, advisorId, subjectCategory, subjectCategories, reason, guidanceNotes, drillQuota, targetAccuracy, deadline, } = payload;
    const resolvedCategory = Array.isArray(subjectCategories) && subjectCategories.length > 0
        ? subjectCategories.join(", ")
        : subjectCategory?.trim() || "General Academic Support";
    if (!Array.isArray(studentIds) ||
        studentIds.length === 0 ||
        !advisorId ||
        !reason?.trim()) {
        throw new ApiError(400, "studentIds array, advisorId, and reason are required.");
    }
    const advisor = await prisma.adminUser.findUnique({
        where: { id: advisorId },
    });
    if (!advisor) {
        throw new ApiError(404, "Advisor profile not found.");
    }
    const advisorRole = String(advisor.role || "").toUpperCase().trim();
    if (advisorRole === "REVIEWCENTER" ||
        advisorRole === "EXTERNAL" ||
        advisorRole.includes("REVIEW") ||
        advisorRole.includes("EXTERNAL")) {
        throw new ApiError(400, "Review center or external accounts cannot be assigned as student advisors.");
    }
    // Find all matching valid students
    const students = await prisma.user.findMany({
        where: { id: { in: studentIds } },
        select: { id: true, name: true, email: true },
    });
    if (students.length === 0) {
        throw new ApiError(404, "None of the specified students were found.");
    }
    // Create guidance assignment for each student
    const rawAssignments = await Promise.all(students.map((student) => prisma.guidanceAssignment.create({
        data: {
            studentId: student.id,
            advisorId,
            assignedById,
            subjectCategory: resolvedCategory,
            reason: reason.trim(),
            guidanceNotes: guidanceNotes?.trim() || "",
            drillQuota: drillQuota !== undefined && !isNaN(Number(drillQuota))
                ? Math.max(5, Math.min(500, Number(drillQuota)))
                : 30,
            targetAccuracy: targetAccuracy !== undefined && !isNaN(Number(targetAccuracy))
                ? Math.max(50, Math.min(100, Number(targetAccuracy)))
                : 75.0,
            deadline: deadline ? new Date(deadline) : null,
            status: GuidanceStatus.PENDING,
        },
    })));
    const assignments = await hydrateGuidanceAssignments(rawAssignments);
    createNotification({
        recipientId: advisorId,
        recipientRole: advisor.role,
        title: "New Student Guidance Assigned (Bulk)",
        message: `${assignments.length} student${assignments.length > 1 ? "s were" : " was"} assigned to you for academic guidance.`,
        type: "STUDENT_ASSIGNED",
        link: "/student-management",
    }).catch((err) => console.warn("Notification error:", err?.message));
    return {
        count: assignments.length,
        assignments,
    };
};
export const createGuidanceAssignment = async (assignedById, payload, creatorRole) => {
    if (Array.isArray(payload.studentIds) && payload.studentIds.length > 0) {
        const bulkResult = await bulkCreateGuidanceAssignments(assignedById, {
            studentIds: payload.studentIds,
            advisorId: payload.advisorId,
            subjectCategory: payload.subjectCategory,
            subjectCategories: payload.subjectCategories,
            reason: payload.reason,
            guidanceNotes: payload.guidanceNotes,
            drillQuota: payload.drillQuota,
            targetAccuracy: payload.targetAccuracy,
            deadline: payload.deadline,
        }, creatorRole);
        return bulkResult.assignments[0];
    }
    if (creatorRole !== Role.SUPERADMIN &&
        creatorRole !== Role.DEAN &&
        creatorRole !== Role.TEAMLEAD) {
        throw new ApiError(403, "Only Superadmin, Dean, and Team Lead users can assign students to advisors.");
    }
    const { studentId, advisorId, subjectCategory, subjectCategories, reason, guidanceNotes, drillQuota, targetAccuracy, deadline, } = payload;
    const resolvedCategory = Array.isArray(subjectCategories) && subjectCategories.length > 0
        ? subjectCategories.join(", ")
        : subjectCategory?.trim() || "General Academic Support";
    if (!studentId || !advisorId || !reason?.trim()) {
        throw new ApiError(400, "studentId, advisorId, and reason are required.");
    }
    const student = await prisma.user.findUnique({
        where: { id: studentId },
    });
    if (!student) {
        throw new ApiError(404, "Student profile not found.");
    }
    const advisor = await prisma.adminUser.findUnique({
        where: { id: advisorId },
    });
    if (!advisor) {
        throw new ApiError(404, "Advisor profile not found.");
    }
    const advisorRole = String(advisor.role || "").toUpperCase().trim();
    if (advisorRole === "REVIEWCENTER" ||
        advisorRole === "EXTERNAL" ||
        advisorRole.includes("REVIEW") ||
        advisorRole.includes("EXTERNAL")) {
        throw new ApiError(400, "Review center or external accounts cannot be assigned as student advisors.");
    }
    const rawAssignment = await prisma.guidanceAssignment.create({
        data: {
            studentId,
            advisorId,
            assignedById,
            subjectCategory: resolvedCategory,
            reason: reason.trim(),
            guidanceNotes: guidanceNotes?.trim() || "",
            drillQuota: drillQuota !== undefined && !isNaN(Number(drillQuota))
                ? Math.max(5, Math.min(500, Number(drillQuota)))
                : 30,
            targetAccuracy: targetAccuracy !== undefined && !isNaN(Number(targetAccuracy))
                ? Math.max(50, Math.min(100, Number(targetAccuracy)))
                : 75.0,
            deadline: deadline ? new Date(deadline) : null,
            status: GuidanceStatus.PENDING,
        },
    });
    const [assignment] = await hydrateGuidanceAssignments([rawAssignment]);
    createNotification({
        recipientId: advisorId,
        recipientRole: advisor.role,
        title: "New Student Guidance Assigned",
        message: `Student ${student.name} was assigned to you for academic guidance.`,
        type: "STUDENT_ASSIGNED",
        link: "/student-management",
    }).catch((err) => console.warn("Notification error:", err?.message));
    return assignment;
};
export const getGuidanceAssignments = async (filters) => {
    const where = {};
    if (filters.status && filters.status !== "ALL") {
        where.status = filters.status;
    }
    if (filters.advisorId) {
        where.advisorId = filters.advisorId;
    }
    if (filters.notAdvisorId) {
        where.advisorId = { not: filters.notAdvisorId };
    }
    if (filters.studentId) {
        where.studentId = filters.studentId;
    }
    if (filters.search?.trim()) {
        const term = filters.search.trim();
        const [matchingStudents, matchingAdvisors] = await Promise.all([
            prisma.user.findMany({
                where: {
                    OR: [
                        { name: { contains: term, mode: "insensitive" } },
                        { email: { contains: term, mode: "insensitive" } },
                    ],
                },
                select: { id: true },
            }),
            prisma.adminUser.findMany({
                where: { name: { contains: term, mode: "insensitive" } },
                select: { id: true },
            }),
        ]);
        const orClauses = [
            { reason: { contains: term, mode: "insensitive" } },
        ];
        if (matchingStudents.length > 0) {
            orClauses.push({ studentId: { in: matchingStudents.map((s) => s.id) } });
        }
        if (matchingAdvisors.length > 0) {
            orClauses.push({ advisorId: { in: matchingAdvisors.map((a) => a.id) } });
        }
        where.OR = orClauses;
    }
    const rawAssignments = await prisma.guidanceAssignment.findMany({
        where,
        orderBy: { createdAt: "desc" },
    });
    // Hydrate relations safely and exclude records whose student account was deleted
    return hydrateGuidanceAssignments(rawAssignments, {
        includeExamResults: true,
        dropMissingStudents: true,
    });
};
export const updateGuidanceAssignment = async (assignmentId, userId, userRole, payload) => {
    const existing = await prisma.guidanceAssignment.findUnique({
        where: { id: assignmentId },
    });
    if (!existing) {
        throw new ApiError(404, "Guidance assignment record not found.");
    }
    const isAssigner = existing.assignedById === userId;
    const isAdvisor = existing.advisorId === userId;
    const isAdmin = userRole === Role.SUPERADMIN ||
        userRole === Role.DEAN ||
        userRole === Role.TEAMLEAD;
    if (!isAssigner && !isAdvisor && !isAdmin) {
        throw new ApiError(403, "You do not have permission to modify this guidance case.");
    }
    const rawUpdated = await prisma.guidanceAssignment.update({
        where: { id: assignmentId },
        data: {
            status: payload.status || existing.status,
            guidanceNotes: payload.guidanceNotes !== undefined
                ? payload.guidanceNotes
                : existing.guidanceNotes,
            resolutionNotes: payload.resolutionNotes !== undefined
                ? payload.resolutionNotes
                : existing.resolutionNotes,
            drillQuota: payload.drillQuota !== undefined && !isNaN(Number(payload.drillQuota))
                ? Math.max(5, Math.min(500, Number(payload.drillQuota)))
                : existing.drillQuota,
            targetAccuracy: payload.targetAccuracy !== undefined && !isNaN(Number(payload.targetAccuracy))
                ? Math.max(50, Math.min(100, Number(payload.targetAccuracy)))
                : existing.targetAccuracy,
            deadline: payload.deadline !== undefined
                ? payload.deadline ? new Date(payload.deadline) : null
                : existing.deadline,
        },
    });
    const [updated] = await hydrateGuidanceAssignments([rawUpdated]);
    return updated;
};
export const getFailingStudents = async () => {
    const [students, dbSubjects] = await Promise.all([
        prisma.user.findMany({
            include: {
                examResults: true,
                mastery: true,
                guidanceAssignments: true,
            },
            orderBy: { createdAt: "desc" },
        }),
        prisma.subject
            .findMany({
            select: { id: true, name: true, weightPercent: true },
        })
            .catch(() => []),
    ]);
    const advisorIds = students.flatMap((st) => (st.guidanceAssignments || []).map((g) => g.advisorId).filter(Boolean));
    const advisorMap = await fetchAdminUserMap(advisorIds);
    const failingStudents = students.map((st) => {
        const totalExams = st.examResults?.length || 0;
        const option2 = computeStudentOption2Standing(st, dbSubjects);
        const nameInfo = resolveNameAndInitials(st);
        const hydratedGuidance = (st.guidanceAssignments || []).map((g) => ({
            ...g,
            advisor: g.advisorId ? advisorMap.get(g.advisorId) ?? null : null,
        }));
        const activeGuidance = hydratedGuidance.find((g) => g.status === GuidanceStatus.PENDING ||
            g.status === GuidanceStatus.IN_PROGRESS);
        return {
            ...st,
            guidanceAssignments: hydratedGuidance,
            name: nameInfo.name,
            firstName: nameInfo.firstName,
            lastName: nameInfo.lastName,
            initials: nameInfo.initials,
            totalExams,
            avgAccuracy: option2.overallScore,
            isFailing: option2.isFailing,
            academicStanding: option2.academicStanding,
            conditionFailed: option2.conditionFailed,
            failingSubjects: option2.failingSubjects,
            activeGuidance: activeGuidance || null,
        };
    });
    return failingStudents;
};
export const sendStudentReachoutEmail = async (advisorId, advisorRole, payload) => {
    const { studentId, guidanceId, subject, message, meetingLink, drillCategory, templateType } = payload;
    if (!studentId || !subject?.trim() || !message?.trim()) {
        throw new ApiError(400, "studentId, subject, and message are required.");
    }
    // 1. Fetch advisor profile
    const advisor = await prisma.adminUser.findUnique({
        where: { id: advisorId },
        select: { id: true, name: true, email: true, role: true },
    });
    if (!advisor) {
        throw new ApiError(404, "Advisor profile not found.");
    }
    // 2. Fetch student profile
    const student = await prisma.user.findUnique({
        where: { id: studentId },
        select: { id: true, name: true, email: true },
    });
    if (!student) {
        throw new ApiError(404, "Student profile not found.");
    }
    // 3. Check for guidance assignment
    let guidanceAssignment = null;
    if (guidanceId) {
        guidanceAssignment = await prisma.guidanceAssignment.findUnique({
            where: { id: guidanceId },
        });
    }
    else {
        guidanceAssignment = await prisma.guidanceAssignment.findFirst({
            where: {
                studentId,
                advisorId,
                status: { in: [GuidanceStatus.PENDING, GuidanceStatus.IN_PROGRESS] },
            },
        });
    }
    // 4. Send email via mail service
    const emailResult = await sendAdvisorOutreachEmail({
        toEmail: student.email,
        studentName: student.name,
        advisorName: advisor.name,
        advisorEmail: advisor.email,
        advisorRole: advisor.role,
        subject: subject.trim(),
        message: message.trim(),
        meetingLink: meetingLink?.trim() || undefined,
        drillCategory: drillCategory || guidanceAssignment?.subjectCategory,
    });
    // 5. Persist persistent OutreachLog record
    const now = new Date();
    const outreachLog = await prisma.outreachLog.create({
        data: {
            studentId: student.id,
            advisorId: advisor.id,
            guidanceId: guidanceAssignment?.id || null,
            channel: "EMAIL",
            subject: subject.trim(),
            message: message.trim(),
            templateType: templateType || null,
            focusSubject: drillCategory || guidanceAssignment?.subjectCategory || null,
            meetingLink: meetingLink?.trim() || null,
            deliveryStatus: emailResult ? "SENT" : "SIMULATED",
            createdAt: now,
        },
    }).catch((err) => {
        console.warn("Failed to persist OutreachLog:", err?.message);
        return null;
    });
    // 6. Update student's lastContactedAt timestamp
    await prisma.user.update({
        where: { id: student.id },
        data: { lastContactedAt: now },
    }).catch((err) => console.warn("Failed to update lastContactedAt on User:", err?.message));
    // 7. Update guidance assignment notes and status if exists
    if (guidanceAssignment) {
        const timestamp = now.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
        const newNote = `[Outreach Email Sent on ${timestamp} by ${advisor.name}]: "${subject.trim()}"`;
        const updatedNotes = guidanceAssignment.guidanceNotes
            ? `${guidanceAssignment.guidanceNotes}\n\n${newNote}`
            : newNote;
        await prisma.guidanceAssignment.update({
            where: { id: guidanceAssignment.id },
            data: {
                guidanceNotes: updatedNotes,
                lastOutreachAt: now,
                status: guidanceAssignment.status === GuidanceStatus.PENDING
                    ? GuidanceStatus.IN_PROGRESS
                    : guidanceAssignment.status,
            },
        }).catch((err) => console.warn("Failed to update GuidanceAssignment:", err?.message));
    }
    // 8. In-app notification for the student
    createNotification({
        recipientId: student.id,
        title: `Academic Guidance from ${advisor.name}`,
        message: `Your advisor ${advisor.name} sent you an outreach email regarding "${subject.trim()}".`,
        type: "INFO",
        link: "/study-plans",
    }).catch((err) => console.warn("Notification error:", err?.message));
    return {
        success: true,
        sentTo: student.email,
        advisorName: advisor.name,
        subject: subject.trim(),
        deliveredAt: now.toISOString(),
        logId: outreachLog?.id || null,
        emailId: emailResult?.id || "simulated",
    };
};
export const getStudentOutreachLogs = async (studentId) => {
    if (!studentId) {
        throw new ApiError(400, "Student ID is required.");
    }
    const logs = await prisma.outreachLog.findMany({
        where: { studentId },
        orderBy: { createdAt: "desc" },
    });
    return hydrateOutreachLogs(logs);
};

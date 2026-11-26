import { z } from "zod";
import { ApiError } from "../../utils/apiError";
import prisma from "../prisma";
import { hashBcrypt } from "../../utils/hash";
import { notifyAnalyticsUpdated } from "./analytics.service";
import { isSuperAdmin, getSuperAdminProfile } from "../../config/credentials";
import { calculateSubjectProficiency, calculateReadinessScore, calculateStandingTier, } from "../../utils/statsCalculator";
import { sendStudentCredentialsEmail } from "../mail.service";
import { StudyPlanService, createStudyPlanSchema } from "./studyPlan.service";
import { SubjectMasteryService, updateSubjectMasterySchema, } from "./subjectMastery.service";
import { ExamResultService, recordExamResultSchema, } from "./examResult.service";
import { AchievementService, awardAchievementSchema, } from "./achievement.service";
import { LessonCompletionService, recordLessonCompletionSchema, } from "./lessonCompletion.service";
import { assessmentService } from "../review-center/assessment.service";
// ============ Option 2: Point-Weighted Subject + PRC Board Weights ============
export const CANONICAL_BOARD_WEIGHTS = {
    "Clinical Chemistry": 20,
    "Microbiology": 20,
    "Hematology": 20,
    "Immunology & Serology and Immunohematology": 20,
    "Clinical Microscopy & Parasitology": 10,
    "Histopathology and Medtech Laws": 10,
};
export function normalizeSubjectDomain(name) {
    if (!name)
        return "General";
    const lower = name.toLowerCase().trim();
    if (lower.includes("chem"))
        return "Clinical Chemistry";
    if (lower.includes("microb"))
        return "Microbiology";
    if (lower.includes("immuno") || lower.includes("serolog") || lower.includes("blood bank")) {
        return "Immunology & Serology and Immunohematology";
    }
    if (lower.includes("hemat"))
        return "Hematology";
    if (lower.includes("microscop") || lower.includes("parasit") || lower.includes("urinalysis")) {
        return "Clinical Microscopy & Parasitology";
    }
    if (lower.includes("histo") || lower.includes("law")) {
        return "Histopathology and Medtech Laws";
    }
    return name.trim();
}
/**
 * Computes Option 2 academic standing:
 * 1. Subject Score = (Sum of Correct Questions in Subject / Sum of Total Questions in Subject) * 100
 * 2. Overall GWA = Sum(Subject Score * Board Weight) / Sum(Tested Board Weights)
 * 3. PRC Licensure Passing Benchmark:
 *    - UNTESTED: 0 exams taken
 *    - FAILING: Overall GWA < 75 OR any tested subject < 50% (PRC Condition Rule)
 *    - PASSING: Overall GWA >= 75 AND all tested subjects >= 50%
 */
export function computeStudentOption2Standing(student, dbSubjects) {
    const examResults = student.examResults || [];
    const totalExamsTaken = examResults.length;
    // Build subject map from DB subjects or canonical board subjects
    const subjectMap = new Map();
    if (Array.isArray(dbSubjects) && dbSubjects.length > 0) {
        for (const sub of dbSubjects) {
            const canonical = normalizeSubjectDomain(sub.name);
            const weight = typeof sub.weightPercent === "number" && sub.weightPercent > 0
                ? sub.weightPercent
                : CANONICAL_BOARD_WEIGHTS[canonical] ?? 10;
            subjectMap.set(canonical, { name: canonical, weight });
        }
    }
    // Ensure all 6 canonical disciplines exist in subjectMap
    for (const [canonName, defaultWeight] of Object.entries(CANONICAL_BOARD_WEIGHTS)) {
        const key = normalizeSubjectDomain(canonName);
        if (!subjectMap.has(key)) {
            subjectMap.set(key, { name: key, weight: defaultWeight });
        }
    }
    // Group exam questions and scores by subject domain
    const subjectAggregates = new Map();
    for (const exam of examResults) {
        const domain = normalizeSubjectDomain(exam.subject || "");
        const agg = subjectAggregates.get(domain) || {
            totalCorrect: 0,
            totalQuestions: 0,
            examCount: 0,
        };
        agg.totalCorrect += exam.score || 0;
        agg.totalQuestions += exam.total || 0;
        agg.examCount += 1;
        subjectAggregates.set(domain, agg);
    }
    // Option 2 Subject Score: (Total Correct in Subject / Total Questions in Subject) * 100
    const evaluatedSubjects = [];
    for (const [domainKey, meta] of subjectMap.entries()) {
        const agg = subjectAggregates.get(domainKey);
        const tested = Boolean(agg && agg.totalQuestions > 0);
        const totalCorrect = agg?.totalCorrect || 0;
        const totalQuestions = agg?.totalQuestions || 0;
        const score = tested ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
        evaluatedSubjects.push({
            subject: meta.name,
            score,
            weight: meta.weight,
            tested,
            totalCorrect,
            totalQuestions,
            examCount: agg?.examCount || 0,
        });
    }
    // If no exams taken at all, standing is UNTESTED
    if (totalExamsTaken === 0) {
        return {
            overallScore: 0,
            academicStanding: "UNTESTED",
            isFailing: false,
            conditionFailed: false,
            conditionFailedSubjects: [],
            failingSubjects: [],
            evaluatedSubjects,
        };
    }
    // Full-Curriculum GWA Evaluation Across All 6 Domains
    const weightedSum = evaluatedSubjects.reduce((acc, s) => acc + s.score * s.weight, 0);
    const totalBoardWeight = evaluatedSubjects.reduce((acc, s) => acc + s.weight, 0);
    const overallScore = totalBoardWeight > 0 ? Math.round(weightedSum / totalBoardWeight) : 0;
    // PRC Section 19 condition rule: < 50% in any domain
    const conditionFailedSubjects = evaluatedSubjects
        .filter((s) => s.score < 50)
        .map((s) => s.subject);
    const conditionFailed = conditionFailedSubjects.length > 0;
    // Failing subjects (<75% benchmark)
    const failingSubjects = evaluatedSubjects
        .filter((s) => s.score < 75)
        .map((s) => s.subject);
    // Student is failing if overall GWA < 75 OR condition failed (< 50% in any domain)
    const isFailing = overallScore < 75 || conditionFailed;
    const academicStanding = isFailing ? "FAILING" : "PASSING";
    return {
        overallScore,
        academicStanding,
        isFailing,
        conditionFailed,
        conditionFailedSubjects,
        failingSubjects,
        evaluatedSubjects,
    };
}
// ============ Validation Schemas ============
export const createStudentSchema = z
    .object({
    email: z.string().email("Invalid email"),
    password: z.string().optional().default(""),
    confirmPassword: z.string().optional().default(""),
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    location: z.string().optional(),
})
    .refine((data) => !data.password || data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
})
    .refine((data) => Boolean((data.name && data.name.trim().length > 0) ||
    (data.firstName && data.firstName.trim().length > 0) ||
    (data.lastName && data.lastName.trim().length > 0)), {
    message: "First name and last name, or full name, are required",
    path: ["firstName"],
});
export const updateStudentSchema = z.object({
    studentId: z.string().min(1, "Student ID is required"),
    name: z.string().min(1, "Name is required").optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    location: z.string().optional(),
});
export class StudentService {
    db;
    subjectsCache = null;
    constructor(db = prisma) {
        this.db = db;
    }
    async getCurriculumSubjects() {
        const isTest = process.env.NODE_ENV === "test";
        const now = Date.now();
        if (!isTest && this.subjectsCache && now < this.subjectsCache.expiresAt) {
            return this.subjectsCache.data;
        }
        const subjects = await this.db.subject.findMany({
            select: {
                id: true,
                name: true,
                weightPercent: true,
                modules: { select: { id: true, isPublished: true } },
            },
            orderBy: { createdAt: "asc" },
        });
        if (!isTest) {
            this.subjectsCache = { data: subjects, expiresAt: now + 30_000 };
        }
        return subjects;
    }
    parseMongoDate(val) {
        const raw = val?.$date ?? val;
        if (!raw)
            return null;
        const d = new Date(raw);
        return isNaN(d.getTime()) ? null : d.toISOString();
    }
    async fetchUserSettingsMap(studentIds) {
        const map = new Map();
        if (studentIds.length === 0 || typeof this.db.$runCommandRaw !== "function") {
            return map;
        }
        try {
            const rawSettings = await this.db.$runCommandRaw({
                find: "UserSettings",
                filter: { userId: { $in: studentIds } },
                projection: {
                    userId: 1,
                    focusSubject: 1,
                    targetExamDate: 1,
                    targetBatch: 1,
                    school: 1,
                    dailyQuota: 1,
                    defaultDifficulty: 1,
                    createdAt: 1,
                    updatedAt: 1,
                },
                batchSize: Math.max(1000, studentIds.length + 10),
            });
            const batch = rawSettings?.cursor?.firstBatch || [];
            for (const item of batch) {
                if (item?.userId) {
                    map.set(item.userId, {
                        ...item,
                        id: item._id?.$oid || item._id?.toString?.() || item._id,
                        targetExamDate: this.parseMongoDate(item.targetExamDate),
                        createdAt: this.parseMongoDate(item.createdAt),
                        updatedAt: this.parseMongoDate(item.updatedAt),
                    });
                }
            }
        }
        catch {
            // Silently continue if collection is not yet populated
        }
        return map;
    }
    async fetchStudyPlansMap(studentIds) {
        const map = new Map();
        if (studentIds.length === 0 || typeof this.db.$runCommandRaw !== "function") {
            return map;
        }
        try {
            const oidList = studentIds
                .filter((id) => /^[0-9a-fA-F]{24}$/.test(id))
                .map((id) => ({ $oid: id }));
            const filter = oidList.length > 0
                ? { $or: [{ userId: { $in: studentIds } }, { userId: { $in: oidList } }] }
                : { userId: { $in: studentIds } };
            const rawPlansResult = await this.db.$runCommandRaw({
                find: "StudyPlan",
                filter,
                batchSize: Math.max(1000, studentIds.length * 6),
            });
            const batch = rawPlansResult?.cursor?.firstBatch || [];
            for (const p of batch) {
                const uid = p.userId?.$oid ||
                    (typeof p.userId === "object" ? p.userId?.$oid : String(p.userId || ""));
                const id = p._id?.$oid ||
                    (typeof p._id === "object" ? p._id?.$oid : String(p._id || ""));
                if (uid) {
                    const endIso = this.parseMongoDate(p.endDate) || this.parseMongoDate(p.targetDate);
                    const list = map.get(uid) || [];
                    list.push({
                        id,
                        userId: uid,
                        subject: p.subject,
                        startDate: this.parseMongoDate(p.startDate),
                        endDate: endIso,
                        targetDate: endIso,
                        priority: p.priority || "MEDIUM",
                        goal: p.goal || "",
                        targetQuestions: typeof p.targetQuestions === "number" ? p.targetQuestions : 50,
                        targetAccuracy: typeof p.targetAccuracy === "number" ? p.targetAccuracy : 75,
                        notes: p.notes || "",
                        status: p.status || "IN_PROGRESS",
                        createdAt: this.parseMongoDate(p.createdAt),
                        updatedAt: this.parseMongoDate(p.updatedAt),
                    });
                    map.set(uid, list);
                }
            }
        }
        catch {
            // Silently continue if collection is not yet populated
        }
        return map;
    }
    async fetchQuestionAttemptSummaries(studentIds) {
        const map = new Map();
        if (studentIds.length === 0 || typeof this.db.$runCommandRaw !== "function") {
            return map;
        }
        const oidList = studentIds
            .filter((id) => /^[0-9a-fA-F]{24}$/.test(id))
            .map((id) => ({ $oid: id }));
        if (oidList.length === 0)
            return map;
        try {
            const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            const rawAgg = await this.db.$runCommandRaw({
                aggregate: "UserQuestionAttempt",
                pipeline: [
                    { $match: { userId: { $in: oidList } } },
                    {
                        $group: {
                            _id: "$userId",
                            latestAttempt: { $max: "$lastAttempt" },
                            weeklyAttemptCount: {
                                $sum: {
                                    $cond: [
                                        { $gte: ["$lastAttempt", { $date: sevenDaysAgo.toISOString() }] },
                                        { $ifNull: ["$attempts", 1] },
                                        0,
                                    ],
                                },
                            },
                        },
                    },
                ],
                cursor: { batchSize: Math.max(1000, studentIds.length + 10) },
            });
            const batch = rawAgg?.cursor?.firstBatch || [];
            for (const row of batch) {
                const uid = row._id?.$oid ||
                    (typeof row._id === "string" ? row._id : String(row._id || ""));
                if (uid) {
                    const latestIso = this.parseMongoDate(row.latestAttempt);
                    map.set(uid, {
                        latestAttemptMs: latestIso ? new Date(latestIso).getTime() : null,
                        weeklyAttemptCount: Number(row.weeklyAttemptCount || 0),
                    });
                }
            }
        }
        catch {
            // Silently fallback to empty attempt map
        }
        return map;
    }
    async fetchAdvisorMap(advisorIds) {
        const map = new Map();
        const uniqueIds = Array.from(new Set(advisorIds.filter(Boolean)));
        if (uniqueIds.length === 0)
            return map;
        const validObjectIds = uniqueIds.filter((id) => /^[0-9a-fA-F]{24}$/.test(id));
        if (validObjectIds.length > 0 && this.db.adminUser?.findMany) {
            try {
                const advisors = await this.db.adminUser.findMany({
                    where: { id: { in: validObjectIds } },
                    select: { id: true, name: true, email: true, role: true },
                });
                for (const adv of advisors) {
                    if (adv?.id) {
                        map.set(adv.id, adv);
                    }
                }
            }
            catch {
                // Silently continue if advisor lookup fails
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
                    });
                }
            }
        }
        return map;
    }
    /**
     * Helper to resolve firstName, lastName, and fullName
     */
    resolveNameParts(rawName, rawFirst, rawLast) {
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
        return { name, firstName, lastName };
    }
    /**
     * Create a new student account
     */
    async createStudent(data) {
        const parsed = createStudentSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten().fieldErrors;
            throw new ApiError(400, "Validation failed", [JSON.stringify(errors)]);
        }
        const { email, password, name: rawName, firstName: rawFirst, lastName: rawLast, location, } = parsed.data;
        const { name, firstName, lastName } = this.resolveNameParts(rawName, rawFirst, rawLast);
        const existingStudent = await this.db.user.findUnique({
            where: { email },
        });
        if (existingStudent) {
            throw new ApiError(400, "Email already registered");
        }
        const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase() +
            Math.random().toString(36).substring(2, 6).toUpperCase();
        const tempPassword = password && password.trim().length >= 6
            ? password.trim()
            : `BQ-STU-${randomChars}`;
        const hashedPass = await hashBcrypt(tempPassword);
        const newStudent = await this.db.user.create({
            data: {
                email: email.toLowerCase().trim(),
                password: hashedPass,
                name: name || "Student",
                firstName: firstName || undefined,
                lastName: lastName || undefined,
                location: location || "Philippines",
                verified: true,
                level: 1,
                xp: 0,
                streak: 0,
            },
        });
        notifyAnalyticsUpdated();
        sendStudentCredentialsEmail({
            toEmail: email.toLowerCase().trim(),
            name: name || "Student",
            password: tempPassword,
            studentId: newStudent.id,
        }).catch((err) => console.error("[StudentService] Email send error:", err));
        return {
            id: newStudent.id,
            email: newStudent.email,
            name: newStudent.name,
            firstName: newStudent.firstName,
            lastName: newStudent.lastName,
            level: newStudent.level,
            xp: newStudent.xp,
            streak: newStudent.streak,
            location: newStudent.location,
            createdAt: newStudent.createdAt,
        };
    }
    /**
     * Helper to compute calendar pace lag and activity engagement cadence for a student
     */
    computeStudentPaceAndEngagement(student, activePlan, lessonCompletions = [], questionAttemptsOrSummary = [], achievements = [], examResults = []) {
        const now = new Date();
        // 1. Calendar Pace Lag
        let calendarPace;
        if (!activePlan || !activePlan.subject) {
            calendarPace = {
                status: "NOT_SCHEDULED",
                expectedPercent: 0,
                actualPercent: 0,
                lagPercent: 0,
                targetDate: null,
            };
        }
        else {
            const rawStart = activePlan.startDate || activePlan.createdAt || student.createdAt;
            const rawEnd = activePlan.endDate || activePlan.targetDate || activePlan.startDate;
            const startDate = rawStart ? new Date(rawStart) : new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
            const endDate = rawEnd ? new Date(rawEnd) : new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
            const totalDuration = endDate.getTime() - startDate.getTime();
            const elapsed = now.getTime() - startDate.getTime();
            let expectedPercent = 0;
            if (totalDuration > 0) {
                expectedPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
            }
            else {
                expectedPercent = now >= endDate ? 100 : 0;
            }
            // Actual completion in active plan's subject
            const normSub = activePlan.subject.trim().toLowerCase();
            const completedLessons = lessonCompletions.filter((c) => {
                const s = (c.subject || "").trim().toLowerCase();
                return (s === normSub || s.includes(normSub) || normSub.includes(s)) && c.status === "completed";
            }).length;
            // Total expected lessons in subject (default 2 based on curriculum map)
            const expectedLessonsCount = 2;
            const actualPercent = Math.min(100, Math.round((completedLessons / expectedLessonsCount) * 100));
            const lagPercent = actualPercent - expectedPercent;
            let status;
            if (now > endDate && actualPercent < 100) {
                status = "CRITICAL";
            }
            else if (lagPercent < -25) {
                status = "CRITICAL";
            }
            else if (lagPercent < -10) {
                status = "BEHIND";
            }
            else {
                status = "ON_TRACK";
            }
            calendarPace = {
                status,
                expectedPercent,
                actualPercent,
                lagPercent,
                activeSubject: activePlan.subject,
                targetDate: activePlan.endDate || activePlan.targetDate || null,
            };
        }
        // 2. Engagement Cadence
        const activityDates = [];
        if (student.createdAt)
            activityDates.push(new Date(student.createdAt).getTime());
        let weeklyAttemptCount = 0;
        const sevenDaysAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
        if (Array.isArray(questionAttemptsOrSummary)) {
            for (const qa of questionAttemptsOrSummary) {
                if (qa.lastAttempt) {
                    const ts = new Date(qa.lastAttempt).getTime();
                    activityDates.push(ts);
                    if (ts >= sevenDaysAgo) {
                        weeklyAttemptCount += qa.attempts || 1;
                    }
                }
            }
        }
        else if (questionAttemptsOrSummary) {
            if (questionAttemptsOrSummary.latestAttemptMs) {
                activityDates.push(questionAttemptsOrSummary.latestAttemptMs);
            }
            weeklyAttemptCount = questionAttemptsOrSummary.weeklyAttemptCount || 0;
        }
        for (const ach of achievements) {
            if (ach.timestamp)
                activityDates.push(new Date(ach.timestamp).getTime());
        }
        for (const ex of examResults) {
            if (ex.timestamp)
                activityDates.push(new Date(ex.timestamp).getTime());
        }
        for (const lc of lessonCompletions) {
            if (lc.updatedAt)
                activityDates.push(new Date(lc.updatedAt).getTime());
        }
        const latestTimestamp = activityDates.length > 0
            ? Math.max(...activityDates)
            : (student.createdAt ? new Date(student.createdAt).getTime() : now.getTime());
        const latestDate = new Date(latestTimestamp);
        const daysSinceLastActive = Math.max(0, Math.floor((now.getTime() - latestTimestamp) / (1000 * 60 * 60 * 24)));
        let engagementStatus;
        if (daysSinceLastActive > 5) {
            engagementStatus = "DORMANT";
        }
        else if (daysSinceLastActive >= 3 || (weeklyAttemptCount === 0 && daysSinceLastActive >= 2)) {
            engagementStatus = "LOW_CADENCE";
        }
        else {
            engagementStatus = "ACTIVE";
        }
        const engagement = {
            status: engagementStatus,
            lastActiveAt: latestDate.toISOString(),
            daysSinceLastActive,
            weeklyAttemptCount,
        };
        return { calendarPace, engagement };
    }
    /**
     * Get all students with optional filters
     */
    async getAllStudents(options) {
        const { search, level, location, advisorId, notAdvisorId, paceStatus, engagement, academicStanding, sortBy, sortOrder = "desc", mode = "full", skip = 0, take = 50, } = options || {};
        const where = {};
        if (search && search.trim()) {
            const q = search.trim();
            where.OR = [
                { name: { contains: q, mode: "insensitive" } },
                { email: { contains: q, mode: "insensitive" } },
                { location: { contains: q, mode: "insensitive" } },
                { firstName: { contains: q, mode: "insensitive" } },
                { lastName: { contains: q, mode: "insensitive" } },
            ];
        }
        if (level && level !== "ALL") {
            if (level === "1")
                where.level = 1;
            else if (level === "2")
                where.level = 2;
            else if (level === "3")
                where.level = 3;
            else if (level === "4+")
                where.level = { gte: 4 };
        }
        if (location && location !== "ALL") {
            where.location = { contains: location, mode: "insensitive" };
        }
        if (advisorId) {
            where.guidanceAssignments = {
                some: {
                    advisorId,
                },
            };
        }
        else if (notAdvisorId) {
            where.guidanceAssignments = {
                none: {
                    advisorId: notAdvisorId,
                },
            };
        }
        const hasCustomSort = Boolean(sortBy && sortBy !== "createdAt");
        const hasCustomFilter = Boolean((search && search.trim()) ||
            (level && level !== "ALL") ||
            (location && location !== "ALL") ||
            advisorId ||
            (paceStatus && paceStatus !== "ALL") ||
            (engagement && engagement !== "ALL") ||
            (academicStanding && academicStanding !== "ALL") ||
            hasCustomSort);
        const createdAtOrder = sortBy === "createdAt" && sortOrder === "asc" ? "asc" : "desc";
        const prismaOrderBy = [
            { createdAt: createdAtOrder },
            { id: createdAtOrder },
        ];
        // Fast compact path for KPI counts, dashboard roster cards, and dropdown selectors
        if (mode === "compact" && !hasCustomFilter) {
            const compactSelect = {
                id: true,
                email: true,
                name: true,
                firstName: true,
                lastName: true,
                level: true,
                xp: true,
                streak: true,
                location: true,
                equippedItem: true,
                createdAt: true,
                lastContactedAt: true,
            };
            const [compactStudents, compactTotal] = await Promise.all([
                this.db.user.findMany({
                    where,
                    skip,
                    take,
                    select: compactSelect,
                    orderBy: prismaOrderBy,
                }),
                this.db.user.count({ where }),
            ]);
            return {
                data: compactStudents,
                summary: {
                    total: compactTotal,
                    onTrack: 0,
                    behind: 0,
                    critical: 0,
                    dormant: 0,
                    failing: 0,
                    atRisk: 0,
                },
                pagination: {
                    total: compactTotal,
                    skip,
                    take,
                    pages: Math.max(1, Math.ceil(compactTotal / take)),
                },
            };
        }
        const isTableMode = mode === "table";
        const selectFields = {
            id: true,
            email: true,
            name: true,
            firstName: true,
            lastName: true,
            level: true,
            xp: true,
            streak: true,
            location: true,
            equippedItem: true,
            createdAt: true,
            lastContactedAt: true,
            achievements: {
                select: {
                    id: true,
                    timestamp: true,
                    subject: true,
                    accuracy: true,
                },
                orderBy: { timestamp: "desc" },
                take: 5,
            },
            mastery: {
                select: {
                    id: true,
                    subject: true,
                    proficiency: true,
                    status: true,
                },
            },
            examResults: {
                select: {
                    id: true,
                    score: true,
                    total: true,
                    accuracy: true,
                    subject: true,
                    timestamp: true,
                },
                orderBy: { timestamp: "desc" },
            },
            lessonCompletions: {
                select: {
                    id: true,
                    subject: true,
                    status: true,
                    updatedAt: true,
                },
            },
            guidanceAssignments: {
                select: {
                    id: true,
                    advisorId: true,
                    status: true,
                    subjectCategory: true,
                    reason: true,
                },
            },
            ...(!isTableMode
                ? {
                    userBadges: {
                        include: {
                            badge: true,
                        },
                        orderBy: { unlockedAt: "desc" },
                    },
                }
                : {}),
        };
        let students = [];
        let total = 0;
        let dbSubjects = [];
        if (hasCustomFilter) {
            const [fetchedStudents, fetchedSubjects] = await Promise.all([
                this.db.user.findMany({
                    where,
                    select: selectFields,
                    orderBy: prismaOrderBy,
                }),
                this.getCurriculumSubjects(),
            ]);
            students = fetchedStudents;
            dbSubjects = fetchedSubjects;
        }
        else {
            const [fetchedStudents, fetchedTotal, fetchedSubjects] = await Promise.all([
                this.db.user.findMany({
                    where,
                    skip,
                    take,
                    select: selectFields,
                    orderBy: prismaOrderBy,
                }),
                this.db.user.count({ where }),
                this.getCurriculumSubjects(),
            ]);
            students = fetchedStudents;
            total = fetchedTotal;
            dbSubjects = fetchedSubjects;
        }
        const studentIds = students.map((s) => s.id);
        const advisorIds = students.flatMap((s) => (s.guidanceAssignments || []).map((g) => g.advisorId).filter(Boolean));
        const [userSettingsMap, studyPlansMap, attemptSummaryMap, advisorMap] = await Promise.all([
            this.fetchUserSettingsMap(studentIds),
            this.fetchStudyPlansMap(studentIds),
            this.fetchQuestionAttemptSummaries(studentIds),
            this.fetchAdvisorMap(advisorIds),
        ]);
        // Ensure deactivated badges are stripped out and attach target period + pace + engagement + academic failure info
        const sanitizedStudents = students.map((s) => {
            const enrichedGuidance = (s.guidanceAssignments || []).map((g) => ({
                ...g,
                advisor: g.advisor ?? (g.advisorId ? advisorMap.get(g.advisorId) || null : null),
            }));
            const settings = userSettingsMap.get(s.id) || null;
            const fetchedPlans = studyPlansMap.get(s.id);
            const rawPlans = fetchedPlans && fetchedPlans.length > 0 ? fetchedPlans : (s.studyPlans || []);
            const plans = rawPlans.map((p) => ({
                ...p,
                endDate: p.endDate || p.targetDate,
            }));
            // Calculate active objective milestone
            const now = new Date();
            const futurePlans = plans
                .filter((p) => p.endDate && new Date(p.endDate) >= now)
                .sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());
            const activeObj = futurePlans.length > 0 ? futurePlans[0] : (plans[0] || null);
            const attemptSummary = attemptSummaryMap.get(s.id) ??
                (Array.isArray(s.questionAttempts)
                    ? s.questionAttempts
                    : { latestAttemptMs: null, weeklyAttemptCount: 0 });
            const { calendarPace, engagement: eng } = this.computeStudentPaceAndEngagement(s, activeObj, s.lessonCompletions || [], attemptSummary, s.achievements || [], s.examResults || []);
            const activeGuidance = enrichedGuidance.find((g) => String(g.status).toUpperCase() === "PENDING" ||
                String(g.status).toUpperCase() === "IN_PROGRESS") || null;
            // Option 2: Point-Weighted Subject + PRC Board Weights Academic Standing
            const option2 = computeStudentOption2Standing(s, dbSubjects);
            const avgAccuracy = option2.overallScore;
            const academicStanding = option2.academicStanding;
            const isFailing = option2.isFailing;
            const conditionFailed = option2.conditionFailed;
            const conditionFailedSubjects = option2.conditionFailedSubjects;
            const failingSubjects = option2.failingSubjects;
            const totalExamsTaken = (s.examResults || []).length;
            // Comprehensive Subject Performance Calculation across ALL required subjects
            const performance = this.computePerformanceAndTargets({ ...s, studyPlans: rawPlans }, settings, dbSubjects);
            const subjectMetrics = performance.subjectMetrics || [];
            return {
                ...s,
                guidanceAssignments: enrichedGuidance,
                studyPlans: rawPlans,
                activeGuidance,
                userSettings: settings,
                activeObjective: activeObj,
                calendarPace,
                engagement: eng,
                totalExamsTaken,
                avgAccuracy,
                failingSubjects,
                conditionFailed,
                conditionFailedSubjects,
                isFailing,
                academicStanding,
                subjectMetrics,
                scorecardSummary: performance.scorecardSummary,
                userBadges: (s.userBadges || []).filter((ub) => !ub.badge || ub.badge.isActive !== false),
            };
        });
        // Compute cohort summary counts
        const summary = {
            total: hasCustomFilter ? sanitizedStudents.length : total,
            onTrack: sanitizedStudents.filter((s) => s.calendarPace?.status === "ON_TRACK").length,
            behind: sanitizedStudents.filter((s) => s.calendarPace?.status === "BEHIND" || s.calendarPace?.status === "CRITICAL").length,
            critical: sanitizedStudents.filter((s) => s.calendarPace?.status === "CRITICAL").length,
            dormant: sanitizedStudents.filter((s) => s.engagement?.status === "DORMANT").length,
            failing: sanitizedStudents.filter((s) => s.isFailing === true).length,
            atRisk: sanitizedStudents.filter((s) => s.isFailing === true || s.calendarPace?.status === "CRITICAL" || s.engagement?.status === "DORMANT").length,
        };
        let resultStudents = sanitizedStudents;
        if (hasCustomFilter) {
            if (paceStatus && paceStatus !== "ALL") {
                if (paceStatus === "BEHIND") {
                    resultStudents = resultStudents.filter((s) => s.calendarPace?.status === "BEHIND" || s.calendarPace?.status === "CRITICAL");
                    resultStudents.sort((a, b) => (a.calendarPace?.lagPercent ?? 0) - (b.calendarPace?.lagPercent ?? 0));
                }
                else if (paceStatus === "UNSCHEDULED" || paceStatus === "NOT_SCHEDULED") {
                    resultStudents = resultStudents.filter((s) => !s.calendarPace || s.calendarPace?.status === "NOT_SCHEDULED");
                }
                else {
                    resultStudents = resultStudents.filter((s) => s.calendarPace?.status === paceStatus);
                }
            }
            if (engagement && engagement !== "ALL") {
                resultStudents = resultStudents.filter((s) => s.engagement?.status === engagement);
            }
            if (academicStanding && academicStanding !== "ALL") {
                if (academicStanding === "FAILING") {
                    resultStudents = resultStudents.filter((s) => s.isFailing === true);
                }
                else if (academicStanding === "PASSING") {
                    resultStudents = resultStudents.filter((s) => s.academicStanding === "PASSING");
                }
                else if (academicStanding === "UNTESTED") {
                    resultStudents = resultStudents.filter((s) => s.academicStanding === "UNTESTED");
                }
                else if (academicStanding === "AT_RISK") {
                    resultStudents = resultStudents.filter((s) => s.isFailing === true || s.calendarPace?.status === "CRITICAL" || s.engagement?.status === "DORMANT");
                }
            }
            if (sortBy) {
                const order = sortOrder === "asc" ? "asc" : "desc";
                resultStudents.sort((a, b) => {
                    if (sortBy === "academicStanding") {
                        const aUntested = a.academicStanding === "UNTESTED";
                        const bUntested = b.academicStanding === "UNTESTED";
                        if (aUntested && !bUntested)
                            return 1;
                        if (!aUntested && bUntested)
                            return -1;
                        if (aUntested && bUntested)
                            return 0;
                        const diff = (a.avgAccuracy ?? 0) - (b.avgAccuracy ?? 0);
                        return order === "asc" ? diff : -diff;
                    }
                    if (sortBy === "student" || sortBy === "name") {
                        const diff = (a.name || "").localeCompare(b.name || "");
                        return order === "asc" ? diff : -diff;
                    }
                    if (sortBy === "calendarPace") {
                        const diff = (a.calendarPace?.lagPercent ?? 0) - (b.calendarPace?.lagPercent ?? 0);
                        return order === "asc" ? diff : -diff;
                    }
                    if (sortBy === "engagement") {
                        const diff = (a.engagement?.daysSinceLastActive ?? 999) - (b.engagement?.daysSinceLastActive ?? 999);
                        return order === "asc" ? diff : -diff;
                    }
                    if (sortBy === "createdAt") {
                        const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                        if (diff !== 0)
                            return order === "asc" ? -diff : diff;
                        const idDiff = String(b.id || "").localeCompare(String(a.id || ""));
                        return order === "asc" ? -idDiff : idDiff;
                    }
                    return 0;
                });
            }
            total = resultStudents.length;
            resultStudents = resultStudents.slice(skip, skip + take);
        }
        return {
            data: resultStudents,
            summary,
            pagination: {
                total,
                skip,
                take,
                pages: Math.max(1, Math.ceil(total / take)),
            },
        };
    }
    /**
     * Helper to calculate technical performance, pointing scorecard, accuracy history,
     * and study target periods matching BoardQuesters algorithms.
     */
    computePerformanceAndTargets(student, userSettings, dbSubjects) {
        const OFFICIAL_DISCIPLINES = [
            "Clinical Chemistry",
            "Microbiology",
            "Hematology",
            "Immunology & Serology and Immunohematology",
            "Clinical Microscopy & Parasitology",
            "Histopathology and Medtech Laws",
        ];
        const dbSubjectNames = Array.isArray(dbSubjects) && dbSubjects.length > 0
            ? dbSubjects
                .filter((s) => {
                const lower = (s.name || "").toLowerCase().trim();
                const isOfficial = OFFICIAL_DISCIPLINES.some((o) => lower.includes(o.toLowerCase()) || o.toLowerCase().includes(lower));
                const hasModules = Array.isArray(s.modules) && s.modules.some((m) => m.isPublished !== false);
                return isOfficial || hasModules;
            })
                .map((s) => s.name)
            : null;
        const STANDARD_SUBJECTS = (dbSubjectNames && dbSubjectNames.length > 0)
            ? dbSubjectNames
            : OFFICIAL_DISCIPLINES;
        const RADAR_LABELS = {
            "Clinical Chemistry": "Chemistry",
            "Hematology": "Hematology",
            "Microbiology": "Microbiology",
            "Immunology & Serology and Immunohematology": "Immunochem",
            "Clinical Microscopy & Parasitology": "Microscopy",
            "Histopathology & MT Laws": "Histopath",
            "Histopathology and Medtech Laws": "Histopath",
        };
        const CURRICULUM_LESSONS_MAP = {
            "Clinical Chemistry": 2,
            "Hematology": 2,
            "Microbiology": 2,
            "Immunology & Serology and Immunohematology": 2,
            "Clinical Microscopy & Parasitology": 2,
            "Histopathology & MT Laws": 2,
            "Histopathology and Medtech Laws": 2,
        };
        if (Array.isArray(dbSubjects) && dbSubjects.length > 0) {
            dbSubjects.forEach((sub) => {
                const count = Array.isArray(sub.modules) ? sub.modules.filter((m) => m.isPublished !== false).length : 0;
                if (count > 0) {
                    CURRICULUM_LESSONS_MAP[sub.name] = count;
                }
            });
        }
        const normalize = (name) => {
            return normalizeSubjectDomain(name);
        };
        const allCompletions = student.lessonCompletions || [];
        const allExamResults = student.examResults || [];
        const allMastery = student.mastery || [];
        const allAchievements = student.achievements || [];
        const allStudyPlans = (student.studyPlans || []).map((sp) => ({
            ...sp,
            startDate: sp.startDate ? new Date(sp.startDate).toISOString() : (sp.createdAt ? new Date(sp.createdAt).toISOString() : new Date().toISOString()),
            endDate: sp.endDate ? new Date(sp.endDate).toISOString() : (sp.targetDate ? new Date(sp.targetDate).toISOString() : new Date().toISOString()),
            targetDate: sp.endDate ? new Date(sp.endDate).toISOString() : (sp.targetDate ? new Date(sp.targetDate).toISOString() : new Date().toISOString()),
            priority: sp.priority || "MEDIUM",
            goal: sp.goal || "",
            targetQuestions: typeof sp.targetQuestions === "number" ? sp.targetQuestions : 50,
            targetAccuracy: typeof sp.targetAccuracy === "number" ? sp.targetAccuracy : 75,
            notes: sp.notes || "",
            status: sp.status || "IN_PROGRESS",
        }));
        // 1. Compute Subject Metrics
        const subjectMetrics = STANDARD_SUBJECTS.map((subjectName) => {
            const normSubject = subjectName.trim().toLowerCase();
            const totalLessons = CURRICULUM_LESSONS_MAP[subjectName] || 2;
            const completedCount = allCompletions.filter((c) => {
                const s = (c.subject || "").trim().toLowerCase();
                return (s === normSubject || s.includes(normSubject) || normSubject.includes(s)) && c.status === "completed";
            }).length;
            const completion = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;
            const matchedExams = allExamResults.filter((e) => {
                const s = normalize(e.subject || "");
                return s === subjectName;
            });
            const totalQAnswered = matchedExams.reduce((sum, r) => sum + (r.total || 0), 0);
            const totalCorrect = matchedExams.reduce((sum, r) => sum + (r.score || 0), 0);
            const rawAccuracy = totalQAnswered > 0 ? (totalCorrect / totalQAnswered) * 100 : 0;
            const volumeWeight = Math.min(1.0, totalQAnswered / 100);
            const dbMasteryRecord = allMastery.find((m) => normalize(m.subject || "") === subjectName);
            const { proficiency, status } = calculateSubjectProficiency({
                dbMastery: dbMasteryRecord,
                exams: matchedExams,
                completedLessons: completedCount,
                totalLessons,
            });
            // BoardQuesters pointing formula: 25 Pts per correct question answered + 6 Pts per % completion (capped at 1,200 max)
            const points = Math.min(1200, Math.round(totalCorrect * 25 + completion * 6));
            return {
                subject: subjectName,
                shortName: subjectName.split(" ")[0],
                radarLabel: RADAR_LABELS[subjectName] || subjectName.split(" ")[0],
                completion,
                mastery: Math.round(rawAccuracy),
                proficiency,
                totalQuestionsAnswered: totalQAnswered,
                totalCorrect,
                masteryStatus: status,
                status,
                points,
            };
        });
        // 2. Compute pointing system totals
        const disciplinePoints = subjectMetrics.reduce((acc, m) => acc + (m.points || 0), 0);
        const totalPoints = disciplinePoints + (student.xp || 0);
        const avgProficiency = calculateReadinessScore(subjectMetrics);
        const avgCompletion = subjectMetrics.length > 0
            ? Math.round(subjectMetrics.reduce((acc, m) => acc + m.completion, 0) / subjectMetrics.length)
            : 0;
        const masteredCount = subjectMetrics.filter((m) => m.status === "Mastered").length;
        // Standing Tier
        const tierStanding = calculateStandingTier(avgProficiency, totalPoints);
        // 3. Compute Accuracy History Bar Chart Data
        const accuracyHistory = STANDARD_SUBJECTS.map((subName) => {
            const canonical = normalize(subName);
            const relevantExams = allExamResults.filter((e) => normalize(e.subject || "") === canonical);
            const relevantAchievements = allAchievements.filter((a) => normalize(a.subject || "") === canonical && a.accuracy !== null && a.accuracy !== undefined);
            let avgAcc = 0;
            let attemptCount = relevantExams.length;
            const totalScore = relevantExams.reduce((sum, r) => sum + (r.score || 0), 0);
            const totalQuestions = relevantExams.reduce((sum, r) => sum + (r.total || 0), 0);
            if (relevantExams.length > 0) {
                const sumAcc = relevantExams.reduce((sum, r) => sum + (r.accuracy || 0), 0);
                avgAcc = Math.round(sumAcc / relevantExams.length);
            }
            else if (relevantAchievements.length > 0) {
                const sumAcc = relevantAchievements.reduce((sum, a) => sum + (a.accuracy || 0), 0);
                avgAcc = Math.round(sumAcc / relevantAchievements.length);
                attemptCount = relevantAchievements.length;
            }
            return {
                subject: RADAR_LABELS[canonical] || canonical.split(" ")[0],
                fullSubjectName: canonical,
                avgAccuracy: avgAcc,
                attemptCount,
                totalScore,
                totalQuestions,
            };
        });
        // 4. Compute Active Mission Objective Milestone
        const now = new Date();
        const futurePlans = allStudyPlans
            .filter((p) => new Date(p.endDate || p.targetDate || p.createdAt) >= now)
            .sort((a, b) => {
            const dateA = new Date(a.endDate || a.targetDate || a.createdAt).getTime();
            const dateB = new Date(b.endDate || b.targetDate || b.createdAt).getTime();
            return dateA - dateB;
        });
        const activePlan = futurePlans.length > 0 ? futurePlans[0] : (allStudyPlans[0] || null);
        let activeObjective = null;
        if (activePlan) {
            const targetEndDate = new Date(activePlan.endDate || activePlan.targetDate || activePlan.createdAt);
            const diffDays = Math.max(0, Math.ceil((targetEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
            const matchedMetric = subjectMetrics.find((m) => normalize(m.subject) === normalize(activePlan.subject));
            activeObjective = {
                id: typeof activePlan.id === "object" && activePlan.id ? activePlan.id.toString() : String(activePlan.id || ""),
                subject: activePlan.subject,
                startDate: activePlan.startDate,
                endDate: activePlan.endDate,
                targetDate: activePlan.endDate || activePlan.targetDate,
                priority: activePlan.priority || "MEDIUM",
                goal: activePlan.goal || "",
                targetQuestions: typeof activePlan.targetQuestions === "number" ? activePlan.targetQuestions : 50,
                targetAccuracy: typeof activePlan.targetAccuracy === "number" ? activePlan.targetAccuracy : 75,
                notes: activePlan.notes || "",
                status: activePlan.status || "IN_PROGRESS",
                daysRemaining: diffDays,
                mastery: matchedMetric?.proficiency ?? matchedMetric?.mastery ?? 0,
                completion: matchedMetric?.completion ?? 0,
                statusMastery: matchedMetric?.status ?? "In Training",
            };
        }
        return {
            userSettings: userSettings || {
                userId: student.id,
                focusSubject: "none",
                targetExamDate: null,
                targetBatch: "",
                school: "",
                dailyQuota: 50,
                defaultDifficulty: "MEDIUM",
            },
            studyPlans: allStudyPlans,
            subjectMetrics,
            accuracyHistory,
            avgProficiency: Number(avgProficiency.toFixed(1)),
            scorecardSummary: {
                totalPoints,
                disciplinePoints,
                avgProficiency: Number(avgProficiency.toFixed(1)),
                avgCompletion,
                masteredCount,
                totalSubjects: STANDARD_SUBJECTS.length,
                tierStanding,
            },
            activeObjective,
        };
    }
    /**
     * Get student profile by ID with full performance and game target period data
     */
    async getStudentById(studentId) {
        if (!studentId ||
            typeof studentId !== "string" ||
            !/^[0-9a-fA-F]{24}$/.test(studentId)) {
            throw new ApiError(404, "Student not found");
        }
        try {
            const [student, userSettingsMap, studyPlansMap, attemptSummaryMap, dbSubjects, outreachLogs,] = await Promise.all([
                this.db.user.findUnique({
                    where: { id: studentId },
                    include: {
                        mastery: true,
                        achievements: {
                            orderBy: { timestamp: "desc" },
                        },
                        examResults: {
                            orderBy: { timestamp: "desc" },
                        },
                        lessonCompletions: true,
                        userBadges: {
                            include: {
                                badge: true,
                            },
                            orderBy: { unlockedAt: "desc" },
                        },
                        guidanceAssignments: true,
                    },
                }),
                this.fetchUserSettingsMap([studentId]),
                this.fetchStudyPlansMap([studentId]),
                this.fetchQuestionAttemptSummaries([studentId]),
                this.getCurriculumSubjects(),
                this.db.outreachLog
                    .findMany({
                    where: { studentId },
                    orderBy: { createdAt: "desc" },
                })
                    .catch(() => []),
            ]);
            if (!student) {
                throw new ApiError(404, "Student not found");
            }
            const { password: _password, ...sanitizedStudent } = student;
            const advisorIdsToResolve = [
                ...(sanitizedStudent.guidanceAssignments || []).map((g) => g.advisorId),
                ...(outreachLogs || []).map((l) => l.advisorId),
            ].filter(Boolean);
            const advisorMap = await this.fetchAdvisorMap(advisorIdsToResolve);
            sanitizedStudent.guidanceAssignments = (sanitizedStudent.guidanceAssignments || []).map((g) => ({
                ...g,
                advisor: g.advisor ?? (g.advisorId ? advisorMap.get(g.advisorId) || null : null),
            }));
            const resolvedOutreachLogs = (outreachLogs || []).map((l) => ({
                ...l,
                advisor: l.advisor ?? (l.advisorId ? advisorMap.get(l.advisorId) || null : null),
            }));
            // Filter out any deactivated badges on the backend level
            if (sanitizedStudent.userBadges &&
                Array.isArray(sanitizedStudent.userBadges)) {
                sanitizedStudent.userBadges = sanitizedStudent.userBadges.filter((ub) => !ub.badge || ub.badge.isActive !== false);
            }
            const userSettings = userSettingsMap.get(studentId) || null;
            const fetchedPlans = studyPlansMap.get(studentId);
            sanitizedStudent.studyPlans =
                fetchedPlans && fetchedPlans.length > 0
                    ? fetchedPlans
                    : (sanitizedStudent.studyPlans || []);
            // Compute performance metrics and target periods matching BoardQuesters
            const performanceData = this.computePerformanceAndTargets(sanitizedStudent, userSettings, dbSubjects);
            // Fetch Review Center candidate transcript if enrolled (passing preloaded candidate)
            let reviewCenterTranscript = null;
            try {
                const candidate = await this.db.reviewCenterCandidate.findFirst({
                    where: {
                        OR: [
                            { studentId: student.id },
                            { email: { equals: student.email, mode: "insensitive" } },
                        ],
                    },
                });
                if (candidate) {
                    reviewCenterTranscript = await assessmentService.getCandidateScoreTranscript(candidate.id, "", undefined, candidate);
                }
            }
            catch {
                // Silently fallback if review center scores unavailable
            }
            const attemptSummary = attemptSummaryMap.get(studentId) ??
                (Array.isArray(sanitizedStudent.questionAttempts)
                    ? sanitizedStudent.questionAttempts
                    : { latestAttemptMs: null, weeklyAttemptCount: 0 });
            // Compute calendar pace lag and activity engagement
            const { calendarPace, engagement: eng } = this.computeStudentPaceAndEngagement(sanitizedStudent, performanceData.activeObjective, sanitizedStudent.lessonCompletions || [], attemptSummary, sanitizedStudent.achievements || [], sanitizedStudent.examResults || []);
            const activeGuidance = (sanitizedStudent.guidanceAssignments || []).find((g) => String(g.status).toUpperCase() === "PENDING" ||
                String(g.status).toUpperCase() === "IN_PROGRESS") || null;
            // Option 2: Point-Weighted Subject + PRC Board Weights Academic Standing
            const totalExamsTaken = (sanitizedStudent.examResults || []).length;
            const option2 = computeStudentOption2Standing(sanitizedStudent, dbSubjects);
            const avgAccuracy = option2.overallScore;
            const academicStanding = option2.academicStanding;
            const isFailing = option2.isFailing;
            const conditionFailed = option2.conditionFailed;
            const conditionFailedSubjects = option2.conditionFailedSubjects;
            const failingSubjects = option2.failingSubjects;
            return {
                ...sanitizedStudent,
                ...performanceData,
                activeGuidance,
                calendarPace,
                engagement: eng,
                reviewCenterTranscript,
                totalExamsTaken,
                avgAccuracy,
                failingSubjects,
                conditionFailed,
                conditionFailedSubjects,
                isFailing,
                academicStanding,
                outreachLogs: resolvedOutreachLogs,
                lastContactedAt: sanitizedStudent.lastContactedAt || null,
            };
        }
        catch (err) {
            if (err instanceof ApiError)
                throw err;
            throw new ApiError(404, "Student not found");
        }
    }
    /**
     * Update student profile
     */
    async updateStudent(data) {
        const parsed = updateStudentSchema.safeParse(data);
        if (!parsed.success) {
            const errors = parsed.error.flatten().fieldErrors;
            throw new ApiError(400, "Validation failed", [JSON.stringify(errors)]);
        }
        const { studentId, name: rawName, firstName: rawFirst, lastName: rawLast, location, } = parsed.data;
        const existingStudent = await this.db.user.findUnique({
            where: { id: studentId },
        });
        if (!existingStudent) {
            throw new ApiError(404, "Student not found");
        }
        const updateData = {};
        if (rawFirst !== undefined)
            updateData.firstName = rawFirst.trim();
        if (rawLast !== undefined)
            updateData.lastName = rawLast.trim();
        if (rawName !== undefined && rawName.trim().length > 0) {
            updateData.name = rawName.trim();
        }
        else if (rawFirst !== undefined || rawLast !== undefined) {
            const effectiveFirst = rawFirst !== undefined
                ? rawFirst.trim()
                : existingStudent.firstName || "";
            const effectiveLast = rawLast !== undefined
                ? rawLast.trim()
                : existingStudent.lastName || "";
            const combined = [effectiveFirst, effectiveLast]
                .filter(Boolean)
                .join(" ")
                .trim();
            if (combined) {
                updateData.name = combined;
            }
        }
        if (location)
            updateData.location = location.trim();
        const updatedStudent = await this.db.user.update({
            where: { id: studentId },
            data: updateData,
            select: {
                id: true,
                email: true,
                name: true,
                firstName: true,
                lastName: true,
                level: true,
                xp: true,
                streak: true,
                location: true,
            },
        });
        return updatedStudent;
    }
    /**
     * Delete student account
     */
    async deleteStudent(studentId) {
        const student = await this.db.user.findUnique({
            where: { id: studentId },
        });
        if (!student) {
            throw new ApiError(404, "Student not found");
        }
        // Cascade delete guidance assignments to prevent orphaned documents in MongoDB
        await this.db.guidanceAssignment.deleteMany({
            where: { studentId },
        }).catch((err) => console.warn("Failed to delete student guidance assignments:", err?.message));
        await this.db.user.delete({
            where: { id: studentId },
        });
        notifyAnalyticsUpdated();
        return { message: "Student deleted successfully" };
    }
    /**
     * Get student statistics (level, XP, streak)
     */
    async getStudentStats(studentId) {
        const student = await this.db.user.findUnique({
            where: { id: studentId },
            select: {
                id: true,
                name: true,
                firstName: true,
                lastName: true,
                level: true,
                xp: true,
                streak: true,
                createdAt: true,
            },
        });
        if (!student) {
            throw new ApiError(404, "Student not found");
        }
        const totalAchievements = await this.db.achievement.count({
            where: { userId: studentId },
        });
        const totalXPEarned = await this.db.achievement.aggregate({
            where: { userId: studentId },
            _sum: {
                xp: true,
            },
        });
        return {
            ...student,
            totalAchievements,
            totalXPEarned: totalXPEarned._sum.xp || 0,
        };
    }
    /**
     * Bulk create / enroll students from CSV
     */
    async bulkCreateStudents(students) {
        if (!Array.isArray(students) || students.length === 0) {
            throw new ApiError(400, "No student entries provided for import.");
        }
        const createdStudents = [];
        const errors = [];
        for (let i = 0; i < students.length; i++) {
            const item = students[i];
            const { name, firstName, lastName } = this.resolveNameParts(item.name, item.firstName, item.lastName);
            const email = item.email?.trim().toLowerCase();
            if (!name || !email) {
                errors.push({
                    email: email || "unknown",
                    name: name || "unknown",
                    error: "Name and Email are required fields.",
                });
                continue;
            }
            const existing = await this.db.user.findUnique({
                where: { email },
            });
            if (existing) {
                errors.push({ email, name, error: "Email already registered." });
                continue;
            }
            const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase() +
                Math.random().toString(36).substring(2, 6).toUpperCase();
            const tempPassword = `BQ-STU-${randomChars}`;
            try {
                const hash = await hashBcrypt(tempPassword);
                const newStudent = await this.db.user.create({
                    data: {
                        email,
                        password: hash,
                        name,
                        firstName: firstName || undefined,
                        lastName: lastName || undefined,
                        location: item.location?.trim() || "Philippines",
                        verified: true,
                        level: 1,
                        xp: 0,
                        streak: 0,
                    },
                });
                sendStudentCredentialsEmail({
                    toEmail: email,
                    name,
                    password: tempPassword,
                    studentId: newStudent.id,
                }).catch((err) => console.error("[BulkStudentImport] Email send error:", err));
                const { password, ...sanitized } = newStudent;
                createdStudents.push(sanitized);
            }
            catch (err) {
                errors.push({
                    email,
                    name,
                    error: err.message || "Failed to enroll student",
                });
            }
        }
        if (createdStudents.length > 0) {
            notifyAnalyticsUpdated();
        }
        return {
            totalProcessed: students.length,
            createdCount: createdStudents.length,
            skippedCount: errors.length,
            createdStudents,
            errors,
        };
    }
}
// ============ Service Instantiations ============
export const studentService = new StudentService();
export const studyPlanService = new StudyPlanService();
export const subjectMasteryService = new SubjectMasteryService();
export const examResultService = new ExamResultService();
export const achievementService = new AchievementService();
export const lessonCompletionService = new LessonCompletionService();
// ============ Re-exports for Backward Compatibility ============
export const createStudent = studentService.createStudent.bind(studentService);
export const getAllStudents = studentService.getAllStudents.bind(studentService);
export const getStudentById = studentService.getStudentById.bind(studentService);
export const updateStudent = studentService.updateStudent.bind(studentService);
export const deleteStudent = studentService.deleteStudent.bind(studentService);
export const getStudentStats = studentService.getStudentStats.bind(studentService);
export const bulkCreateStudents = studentService.bulkCreateStudents.bind(studentService);
export const createStudyPlan = studyPlanService.createStudyPlan.bind(studyPlanService);
export const getStudyPlans = studyPlanService.getStudyPlans.bind(studyPlanService);
export const deleteStudyPlan = studyPlanService.deleteStudyPlan.bind(studyPlanService);
export const updateSubjectMastery = subjectMasteryService.updateSubjectMastery.bind(subjectMasteryService);
export const getSubjectMastery = subjectMasteryService.getSubjectMastery.bind(subjectMasteryService);
export const recordExamResult = examResultService.recordExamResult.bind(examResultService);
export const getExamResults = examResultService.getExamResults.bind(examResultService);
export const getExamResultStats = examResultService.getExamResultStats.bind(examResultService);
export const awardAchievement = achievementService.awardAchievement.bind(achievementService);
export const getAchievements = achievementService.getAchievements.bind(achievementService);
export const recordLessonCompletion = lessonCompletionService.recordLessonCompletion.bind(lessonCompletionService);
export const getLessonCompletions = lessonCompletionService.getLessonCompletions.bind(lessonCompletionService);
export const getLessonCompletionProgress = lessonCompletionService.getLessonCompletionProgress.bind(lessonCompletionService);
// ============ Re-exports of Schemas and Types ============
export { createStudyPlanSchema, StudyPlanService, updateSubjectMasterySchema, SubjectMasteryService, recordExamResultSchema, ExamResultService, awardAchievementSchema, AchievementService, recordLessonCompletionSchema, LessonCompletionService, };

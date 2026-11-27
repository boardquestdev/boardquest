import { z } from "zod";
import { ApiError } from "../../utils/apiError";
import prisma from "../prisma";
import { hashBcrypt } from "../../utils/hash";
import { notifyAnalyticsUpdated } from "./analytics.service";
import { isSuperAdmin, getSuperAdminProfile } from "../../config/credentials";
import { sendStudentCredentialsEmail } from "../mail.service";
import { StudyPlanService, createStudyPlanSchema } from "./studyPlan.service";
import { SubjectMasteryService, updateSubjectMasterySchema, } from "./subjectMastery.service";
import { ExamResultService, recordExamResultSchema, } from "./examResult.service";
import { AchievementService, awardAchievementSchema, } from "./achievement.service";
import { LessonCompletionService, recordLessonCompletionSchema, } from "./lessonCompletion.service";
import { assessmentService } from "../review-center/assessment.service";
import { CANONICAL_BOARD_WEIGHTS, normalizeSubjectDomain, computeStudentOption2Standing, resolveNameAndInitials, getLevelFromXp, getLevelProgress, getStreakMultiplier, calculateCombatStats, syncAndValidateUserStreak, computeTopicMasteryForStudent, fetchQuestionCountsBySubject, computeSubjectMetricsAndScorecard, computeCalendarPaceAndEngagement, buildUserIdValues, extractMongoId, } from "../shared/studentMetrics.engine";
export { CANONICAL_BOARD_WEIGHTS, normalizeSubjectDomain, computeStudentOption2Standing, };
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
            const idValues = studentIds.flatMap((id) => buildUserIdValues(id));
            const rawSettings = await this.db.$runCommandRaw({
                find: "UserSettings",
                filter: { userId: { $in: idValues } },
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
                const uid = extractMongoId(item?.userId);
                if (uid) {
                    map.set(uid, {
                        ...item,
                        id: extractMongoId(item._id) || item.id,
                        userId: uid,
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
    computeStudentPaceAndEngagement(student, activePlan, lessonCompletions = [], questionAttemptsOrSummary = [], achievements = [], examResults = [], subjectMetrics) {
        return computeCalendarPaceAndEngagement({
            student,
            activePlan,
            lessonCompletions,
            questionAttemptsOrSummary,
            achievements,
            examResults,
            subjectMetrics,
        });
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
            const enrichedCompact = compactStudents.map((cs) => {
                const nameInfo = resolveNameAndInitials(cs);
                return {
                    ...cs,
                    name: nameInfo.name,
                    firstName: nameInfo.firstName,
                    lastName: nameInfo.lastName,
                    initials: nameInfo.initials,
                };
            });
            return {
                data: enrichedCompact,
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
        const [userSettingsMap, studyPlansMap, attemptSummaryMap, advisorMap, questionCountsBySubject,] = await Promise.all([
            this.fetchUserSettingsMap(studentIds),
            this.fetchStudyPlansMap(studentIds),
            this.fetchQuestionAttemptSummaries(studentIds),
            this.fetchAdvisorMap(advisorIds),
            fetchQuestionCountsBySubject(this.db, dbSubjects),
        ]);
        const formatStudentRow = (s, settingsMap, plansMap, attemptsMap, advMap) => {
            const enrichedGuidance = (s.guidanceAssignments || []).map((g) => ({
                ...g,
                advisor: g.advisor ?? (g.advisorId ? advMap.get(g.advisorId) || null : null),
            }));
            const settings = settingsMap.get(s.id) || null;
            const fetchedPlans = plansMap.get(s.id);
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
            const attemptSummary = attemptsMap.get(s.id) ??
                (Array.isArray(s.questionAttempts)
                    ? s.questionAttempts
                    : { latestAttemptMs: null, weeklyAttemptCount: 0 });
            // Comprehensive Subject Performance Calculation across ALL required subjects
            const performance = this.computePerformanceAndTargets({ ...s, studyPlans: rawPlans }, settings, dbSubjects, questionCountsBySubject);
            const subjectMetrics = performance.subjectMetrics || [];
            const { calendarPace, engagement: eng } = this.computeStudentPaceAndEngagement(s, activeObj, s.lessonCompletions || [], attemptSummary, s.achievements || [], s.examResults || [], subjectMetrics);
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
            const nameInfo = resolveNameAndInitials(s);
            const effectiveXp = Number(s.xp || 0);
            const effectiveStreak = Number(s.streak || 0);
            const effectiveLevel = s.level ?? getLevelFromXp(effectiveXp);
            const combatStats = calculateCombatStats(effectiveLevel, effectiveStreak, s.equippedItem);
            const { bonusPct: streakBonusPct } = getStreakMultiplier(effectiveStreak);
            const xpProgress = getLevelProgress(effectiveXp);
            return {
                ...s,
                name: nameInfo.name,
                firstName: nameInfo.firstName,
                lastName: nameInfo.lastName,
                initials: nameInfo.initials,
                combatStats,
                streakBonusPct,
                xpProgress,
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
        };
        // Ensure deactivated badges are stripped out and attach target period + pace + engagement + academic failure info
        const sanitizedStudents = students.map((s) => formatStudentRow(s, userSettingsMap, studyPlansMap, attemptSummaryMap, advisorMap));
        // Compute cohort-wide summary counts (avoids page-sliced summary bias when paginated)
        let summarySource = sanitizedStudents;
        if (!hasCustomFilter && total > students.length && students.length > 0) {
            const cohortRows = await this.db.user
                .findMany({
                where,
                select: {
                    id: true,
                    createdAt: true,
                    achievements: { select: { id: true, timestamp: true, subject: true, accuracy: true } },
                    examResults: { select: { id: true, score: true, total: true, accuracy: true, subject: true, timestamp: true } },
                    lessonCompletions: { select: { id: true, subject: true, status: true, updatedAt: true } },
                    mastery: { select: { subject: true, proficiency: true, status: true } },
                },
            })
                .catch(() => []);
            if (Array.isArray(cohortRows) && cohortRows.length > 0) {
                const cohortIds = cohortRows.map((c) => c.id);
                const [cSettingsMap, cPlansMap, cAttemptsMap] = await Promise.all([
                    this.fetchUserSettingsMap(cohortIds),
                    this.fetchStudyPlansMap(cohortIds),
                    this.fetchQuestionAttemptSummaries(cohortIds),
                ]);
                summarySource = cohortRows.map((c) => formatStudentRow(c, cSettingsMap, cPlansMap, cAttemptsMap, new Map()));
            }
        }
        const summary = {
            total: hasCustomFilter ? sanitizedStudents.length : total,
            onTrack: summarySource.filter((s) => s.calendarPace?.status === "ON_TRACK").length,
            behind: summarySource.filter((s) => s.calendarPace?.status === "BEHIND" || s.calendarPace?.status === "CRITICAL").length,
            critical: summarySource.filter((s) => s.calendarPace?.status === "CRITICAL").length,
            dormant: summarySource.filter((s) => s.engagement?.status === "DORMANT").length,
            failing: summarySource.filter((s) => s.isFailing === true).length,
            atRisk: summarySource.filter((s) => s.isFailing === true || s.calendarPace?.status === "CRITICAL" || s.engagement?.status === "DORMANT").length,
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
     * and study target periods matching canonical Game algorithms.
     */
    computePerformanceAndTargets(student, userSettings, dbSubjects, questionCountsBySubject, topicBreakdownBySubject) {
        return computeSubjectMetricsAndScorecard({
            student,
            userSettings,
            dbSubjects,
            questionCountsBySubject,
            topicBreakdownBySubject,
        });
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
            // Dynamically validate & sync DailyLogin streak and resolve firstName/lastName/initials
            const [streakResult, topicMasteryResult] = await Promise.all([
                syncAndValidateUserStreak(this.db, studentId, sanitizedStudent.streak || 0),
                computeTopicMasteryForStudent(this.db, studentId, {
                    studentName: sanitizedStudent.name,
                    preloadedSubjects: dbSubjects,
                    examResults: sanitizedStudent.examResults || [],
                }).catch(() => null),
            ]);
            sanitizedStudent.streak = streakResult.streak;
            if (streakResult.firstName && !sanitizedStudent.firstName) {
                sanitizedStudent.firstName = streakResult.firstName;
            }
            if (streakResult.lastName && !sanitizedStudent.lastName) {
                sanitizedStudent.lastName = streakResult.lastName;
            }
            const nameInfo = resolveNameAndInitials(sanitizedStudent);
            const effectiveXp = Number(sanitizedStudent.xp || 0);
            const effectiveLevel = sanitizedStudent.xp !== undefined && sanitizedStudent.xp !== null
                ? getLevelFromXp(effectiveXp)
                : Number(sanitizedStudent.level || 1);
            sanitizedStudent.level = effectiveLevel;
            const combatStats = calculateCombatStats(effectiveLevel, sanitizedStudent.streak || 0, sanitizedStudent.equippedItem);
            const { bonusPct: streakBonusPct } = getStreakMultiplier(sanitizedStudent.streak || 0);
            const xpProgress = getLevelProgress(effectiveXp);
            // Compute performance metrics and target periods matching canonical Game formula
            const performanceData = this.computePerformanceAndTargets(sanitizedStudent, userSettings, dbSubjects, topicMasteryResult?.questionCountsBySubject, topicMasteryResult?.breakdownMap);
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
            const { calendarPace, engagement: eng } = this.computeStudentPaceAndEngagement(sanitizedStudent, performanceData.activeObjective, sanitizedStudent.lessonCompletions || [], attemptSummary, sanitizedStudent.achievements || [], sanitizedStudent.examResults || [], performanceData.subjectMetrics);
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
                name: nameInfo.name,
                firstName: nameInfo.firstName,
                lastName: nameInfo.lastName,
                initials: nameInfo.initials,
                combatStats,
                streakBonusPct,
                xpProgress,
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
            throw err;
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

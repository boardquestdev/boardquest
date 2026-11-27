import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";
import { notifyAnalyticsUpdated } from "../../services/admin/analytics.service";
import {
  buildMongoIdFilter,
  buildUserIdValues,
  calculateCombatStats,
  computeSubjectMetricsAndScorecard,
  computeTopicMasteryForStudent,
  extractMongoId,
  getLevelFromXp,
  getLevelProgress,
  getLocalTodayDateString,
  getRankTitle,
  getStreakMultiplier,
  parseMongoDateValue,
  resolveNameAndInitials,
  syncAndValidateUserStreak,
} from "../../services/shared/studentMetrics.engine";

const DAILY_LOGIN_REWARDS = [
  { day: 1, xp: 50, title: "Day 1", subtitle: "Daily Check-in Kickoff", isMilestone: false, highlightColor: "text-blue-500" },
  { day: 2, xp: 75, title: "Day 2", subtitle: "Building Momentum", isMilestone: false, highlightColor: "text-cyan-500" },
  { day: 3, xp: 100, title: "Day 3", subtitle: "Cognitive Focus", isMilestone: false, highlightColor: "text-emerald-500" },
  { day: 4, xp: 150, title: "Day 4", subtitle: "Mid-Week Fortitude", isMilestone: false, highlightColor: "text-indigo-500" },
  { day: 5, xp: 200, title: "Day 5", subtitle: "Mastery Acceleration", isMilestone: false, highlightColor: "text-amber-500" },
  { day: 6, xp: 300, title: "Day 6", subtitle: "Licensure Discipline", isMilestone: false, highlightColor: "text-orange-500" },
  { day: 7, xp: 500, title: "Day 7", subtitle: "Dean's Distinction Chest", badge: "7-Day Champion", isMilestone: true, highlightColor: "text-primary" },
];

function calculateCycleDay(streak: number): number {
  if (streak <= 0) return 1;
  const mod = streak % 7;
  return mod === 0 ? 7 : mod;
}

function buildDailyLoginFilter(userId: string, dateKey: string) {
  const idValues = buildUserIdValues(userId);
  return {
    $and: [
      { $or: [{ userId: { $in: idValues } }, { studentId: { $in: idValues } }] },
      { $or: [{ dateKey }, { date: dateKey }] },
    ],
  };
}

async function fetchUserSettingsDoc(userId: string) {
  if (typeof (prisma as any).$runCommandRaw !== "function") return null;
  try {
    const res: any = await (prisma as any).$runCommandRaw({
      find: "UserSettings",
      filter: { userId: { $in: buildUserIdValues(userId) } },
      limit: 1,
    });
    return res?.cursor?.firstBatch?.[0] || null;
  } catch {
    return null;
  }
}

async function fetchMongoStudyPlans(userId: string) {
  if (typeof (prisma as any).$runCommandRaw !== "function") return [];
  try {
    const res: any = await (prisma as any).$runCommandRaw({
      find: "StudyPlan",
      filter: { userId: { $in: buildUserIdValues(userId) } },
      batchSize: 50,
    });
    return (res?.cursor?.firstBatch || []).map((p: any) => ({
      ...p,
      id: extractMongoId(p._id),
      userId: extractMongoId(p.userId),
      startDate: parseMongoDateValue(p.startDate)?.toISOString(),
      endDate: parseMongoDateValue(p.endDate || p.targetDate)?.toISOString(),
      targetDate: parseMongoDateValue(p.targetDate || p.endDate)?.toISOString(),
      createdAt: parseMongoDateValue(p.createdAt)?.toISOString(),
      updatedAt: parseMongoDateValue(p.updatedAt)?.toISOString(),
    }));
  } catch {
    return [];
  }
}

export const getUserStats = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [user, totalUsers, settingsDoc, dbSubjects, mongoPlans, rankTiers] = await Promise.all([
    prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        mastery: true,
        examResults: { orderBy: { timestamp: "desc" } },
        lessonCompletions: true,
        studyPlans: true,
        userBadges: {
          include: { badge: true },
          orderBy: { unlockedAt: "desc" },
        },
        achievements: {
          orderBy: { timestamp: "desc" },
          take: 25,
        },
      },
    }),
    prisma.user.count(),
    fetchUserSettingsDoc(authUser.id),
    prisma.subject
      .findMany({
        select: {
          id: true,
          name: true,
          weightPercent: true,
          modules: { select: { id: true, isPublished: true } },
        },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => []),
    fetchMongoStudyPlans(authUser.id),
    prisma.rankTier.findMany({ orderBy: { minLevel: "asc" } }).catch(() => []),
  ]);

  if (!user) throw new ApiError(404, "User not found");

  // 1. Validate & sync streak against DailyLogin + Quest/Exam activity
  const streakResult = await syncAndValidateUserStreak(prisma, user.id, user.streak || 0);
  const currentStreak = streakResult.streak;

  // 2. Heal level from progressive XP curve if drifted
  const effectiveXp = Number(user.xp || 0);
  const expectedLevel = getLevelFromXp(effectiveXp);
  if (user.level !== expectedLevel) {
    prisma.user
      .update({ where: { id: user.id }, data: { level: expectedLevel } })
      .catch(() => {});
  }

  // 3. Merge first/last name & resolve canonical initials
  const mergedFirst = streakResult.firstName || user.firstName;
  const mergedLast = streakResult.lastName || user.lastName;
  const nameInfo = resolveNameAndInitials({
    name: user.name,
    firstName: mergedFirst,
    lastName: mergedLast,
    email: user.email,
  });

  // 4. Canonical combat attributes, XP progress, and streak multiplier
  const combatStats = calculateCombatStats(expectedLevel, currentStreak, user.equippedItem);
  const xpProgress = getLevelProgress(effectiveXp);
  const streakMultiplier = getStreakMultiplier(currentStreak);
  const rankTitle = getRankTitle(expectedLevel, rankTiers);

  // 5. Compute canonical subject metrics & scorecard (SSoT matching Admin)
  const mergedPlans =
    mongoPlans.length > 0 ? mongoPlans : (user.studyPlans || []);
  const topicMastery = await computeTopicMasteryForStudent(prisma, user.id, {
    studentName: nameInfo.name,
    preloadedSubjects: dbSubjects,
    examResults: user.examResults || [],
  }).catch(() => null);

  const perf = computeSubjectMetricsAndScorecard({
    student: { ...user, level: expectedLevel, streak: currentStreak, studyPlans: mergedPlans },
    dbSubjects,
    userSettings: settingsDoc,
    questionCountsBySubject: topicMastery?.questionCountsBySubject,
    topicBreakdownBySubject: topicMastery?.breakdownMap,
  });

  // 6. Curriculum lesson completions & today's questions answered
  const curriculumLessonsCount = (user.lessonCompletions || []).filter(
    (lc) => String(lc.status || "").toLowerCase() === "completed" && !String(lc.lessonId || "").includes("_")
  ).length;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayExamTotal = (user.examResults || [])
    .filter((e) => e.timestamp && new Date(e.timestamp) >= todayStart)
    .reduce((sum, e) => sum + (e.total || 0), 0);

  let todayAttemptsCount = 0;
  if (typeof (prisma as any).userQuestionAttempt?.count === "function") {
    todayAttemptsCount = await (prisma as any).userQuestionAttempt
      .count({
        where: { userId: user.id, lastAttempt: { gte: todayStart } },
      })
      .catch(() => 0);
  }
  const todayQuestions = Math.max(todayExamTotal, todayAttemptsCount);

  // 7. Rank percentile & class metadata
  const rankCount = await prisma.user.count({
    where: { xp: { gt: effectiveXp } },
  });
  const userRank = rankCount + 1;
  const rankingPercentage = Math.round(((totalUsers - rankCount) / Math.max(1, totalUsers)) * 100);
  const classYear = new Date(user.createdAt).getFullYear() - 1;
  const classString = `MedTech Class of ${classYear}`;

  // 8. Review Center enrollment
  const candidate = await prisma.reviewCenterCandidate
    .findFirst({
      where: {
        OR: [{ studentId: user.id }, { email: { equals: user.email, mode: "insensitive" } }],
      },
    })
    .catch(() => null);

  const reviewCenterEnrollment = candidate
    ? {
        isEnrolled: candidate.status === "ENROLLED" || candidate.status === "ACTIVE",
        companyName: candidate.companyName,
        schoolYear: candidate.schoolYear,
        batch: candidate.batch,
        reviewCenterId: candidate.reviewCenterId,
      }
    : { isEnrolled: false };

  let parsedInventory: Record<string, number> = {};
  try {
    parsedInventory =
      typeof user.inventory === "string"
        ? JSON.parse(user.inventory || "{}")
        : (user.inventory as any) || {};
  } catch {
    parsedInventory = {};
  }

  const responseData = {
    id: user.id,
    name: nameInfo.name,
    firstName: nameInfo.firstName,
    lastName: nameInfo.lastName,
    initials: nameInfo.initials,
    email: user.email,
    level: expectedLevel,
    xp: effectiveXp,
    xpProgress,
    rankTitle,
    streak: currentStreak,
    loginStreak: currentStreak,
    streakBroken: streakResult.streakBroken,
    previousStreak: streakResult.previousStreak,
    streakBonusPct: streakMultiplier.bonusPct,
    streakMultiplier: streakMultiplier.multiplier,
    combatStats,
    inventory: parsedInventory,
    equippedItem: user.equippedItem || "none",
    location: user.location || "Philippines",
    avatarUrl: user.avatarUrl || null,
    rank: userRank,
    userRank,
    rankingPercentage,
    classString,
    accuracy: perf.avgProficiency,
    avgProficiency: perf.avgProficiency,
    totalPoints: perf.totalPoints,
    disciplinePoints: perf.disciplinePoints,
    scorecardSummary: perf.scorecardSummary,
    subjectMetrics: perf.subjectMetrics,
    studyPlans: perf.studyPlans,
    activeObjective: perf.activeObjective,
    todayQuestions,
    _count: {
      lessonCompletions: curriculumLessonsCount,
    },
    mastery: user.mastery,
    badges: user.userBadges.map((ub) => ub.badge).filter((b) => b && b.isActive !== false),
    achievements: user.achievements.map((a) => ({
      id: a.id,
      task: a.task,
      type: a.type,
      badge: a.badge,
      xp: a.xp,
      accuracy: a.accuracy,
      confidenceLevel: a.confidenceLevel,
      questMode: a.questMode,
      subject: a.subject,
      timestamp: a.timestamp,
    })),
    reviewCenterEnrollment,
    userSettings: settingsDoc
      ? {
          focusSubject: settingsDoc.focusSubject || "Clinical Chemistry",
          targetExamDate: parseMongoDateValue(settingsDoc.targetExamDate)?.toISOString() || null,
          targetBatch: settingsDoc.targetBatch || "",
          school: settingsDoc.school || "",
          dailyQuota: Number(settingsDoc.dailyQuota || 20),
          defaultDifficulty: settingsDoc.defaultDifficulty || "MEDIUM",
          arenaNickname: settingsDoc.arenaNickname || "",
          avatarGender: settingsDoc.avatarGender || "male",
          hasCompletedArenaOnboarding: Boolean(settingsDoc.hasCompletedArenaOnboarding),
        }
      : null,
    focusSubject: settingsDoc?.focusSubject || "Clinical Chemistry",
    arenaNickname: settingsDoc?.arenaNickname || "",
    avatarGender: settingsDoc?.avatarGender || "male",
    hasCompletedArenaOnboarding: Boolean(settingsDoc?.hasCompletedArenaOnboarding),
    dailyQuota: Number(settingsDoc?.dailyQuota || 20),
    createdAt: user.createdAt,
  };

  res.status(200).json(new ApiResponse(200, responseData, "User stats retrieved successfully"));
});

export const getUserBadges = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [userBadges, masterBadges] = await Promise.all([
    prisma.userBadge.findMany({
      where: { userId: authUser.id },
      include: { badge: true },
      orderBy: { unlockedAt: "desc" },
    }),
    prisma.badge.findMany({
      where: { isActive: true },
    }),
  ]);

  const masterBadgeMap = new Map<string, any>();
  masterBadges.forEach((b) => {
    if (b.badgeId) masterBadgeMap.set(b.badgeId, b);
    if (b.id) masterBadgeMap.set(b.id, b);
  });

  const result = userBadges.map((ub) => {
    const badgeDef = masterBadgeMap.get(ub.badgeSlug) || ub.badge || {};
    return {
      id: ub.id,
      badgeSlug: ub.badgeSlug || badgeDef.badgeId || "gold",
      subject: ub.subject || undefined,
      questMode: ub.questMode || undefined,
      accuracy: ub.accuracy || 0,
      confidenceLevel: ub.confidenceLevel || undefined,
      xpEarned: ub.xpEarned || badgeDef.xpReward || 0,
      unlockedAt: ub.unlockedAt ? ub.unlockedAt.toISOString() : new Date().toISOString(),
      title: badgeDef.title || ub.badgeSlug || "Master",
      name: badgeDef.name || "Quest Badge",
      description: badgeDef.description || badgeDef.unlockCondition || "Earned in Quest Arena",
      category: badgeDef.category || "QUEST",
      icon: badgeDef.icon || "trophy",
      spriteUrl: badgeDef.spriteUrl || null,
      color: badgeDef.color || "#FFD700",
      unlockCondition: badgeDef.unlockCondition || "Completed in Quest Arena",
      xpReward: badgeDef.xpReward || 50,
    };
  });

  res.status(200).json(new ApiResponse(200, result, "User badges retrieved"));
});

export const getAllMasterBadges = asyncHandler(async (_req: Request, res: Response) => {
  const badges = await prisma.badge.findMany({
    where: { isActive: true },
  });

  const formatted = badges.map((b) => ({
    id: b.id,
    badgeId: b.badgeId,
    title: b.title,
    name: b.name,
    description: b.description,
    category: b.category,
    tier: b.tier,
    icon: b.icon,
    spriteUrl: b.spriteUrl,
    color: b.color,
    unlockCondition: b.unlockCondition,
    xpReward: b.xpReward,
  }));

  res.status(200).json(new ApiResponse(200, formatted, "Master badges retrieved"));
});

export const getLeaderboard = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  const page = Math.max(1, parseInt((req.query.page as string) || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt((req.query.limit as string) || "10", 10) || 10));
  const skip = (page - 1) * limit;

  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);

  const [allUsers, rankTiers, weeklyAchievements] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ xp: "desc" }, { level: "desc" }],
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        level: true,
        xp: true,
        streak: true,
        avatarUrl: true,
        location: true,
      },
    }),
    prisma.rankTier.findMany({ orderBy: { minLevel: "asc" } }).catch(() => []),
    prisma.achievement
      .findMany({
        where: { timestamp: { gte: weekStart } },
        select: { userId: true, xp: true },
      })
      .catch(() => []),
  ]);

  const weeklyXpMap = new Map<string, number>();
  for (const a of weeklyAchievements) {
    weeklyXpMap.set(a.userId, (weeklyXpMap.get(a.userId) || 0) + (a.xp || 0));
  }

  const enriched = allUsers.map((u, idx) => {
    const nameInfo = resolveNameAndInitials(u);
    const lvl = getLevelFromXp(u.xp || 0);
    return {
      rank: idx + 1,
      id: u.id,
      name: nameInfo.name,
      firstName: nameInfo.firstName,
      lastName: nameInfo.lastName,
      initials: nameInfo.initials,
      level: lvl,
      xp: u.xp || 0,
      weeklyXp: weeklyXpMap.get(u.id) || 0,
      streak: u.streak || 0,
      avatarUrl: u.avatarUrl || null,
      location: u.location || "Philippines",
      rankTitle: getRankTitle(lvl, rankTiers),
    };
  });

  const currentUserEntry = authUser?.id
    ? enriched.find((e) => e.id === authUser.id) || null
    : null;

  const pagedEntries = enriched.slice(skip, skip + limit);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        topUsers: enriched.slice(0, 50),
        entries: pagedEntries,
        total: enriched.length,
        totalUsers: enriched.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(enriched.length / limit)),
        currentUserRank: currentUserEntry?.rank ?? null,
        userRank: currentUserEntry?.rank ?? null,
      },
      "Leaderboard retrieved successfully"
    )
  );
});

export const updateUserProfile = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { name, firstName, lastName, avatarUrl, location, equippedItem } = req.body;

  const existing = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (!existing) throw new ApiError(404, "User not found");

  const resolvedFirst = firstName !== undefined ? String(firstName).trim() : existing.firstName || "";
  const resolvedLast = lastName !== undefined ? String(lastName).trim() : existing.lastName || "";
  const resolvedName =
    name !== undefined
      ? String(name).trim()
      : `${resolvedFirst} ${resolvedLast}`.trim() || existing.name;

  const updated = await prisma.user.update({
    where: { id: authUser.id },
    data: {
      name: resolvedName,
      firstName: resolvedFirst || null,
      lastName: resolvedLast || null,
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(location !== undefined && { location: String(location).trim() }),
      ...(equippedItem !== undefined && { equippedItem }),
    },
  });

  // Keep denormalized name caches in DailyLogin & StudentWarningSummaries synchronized
  if (typeof (prisma as any).$runCommandRaw === "function") {
    const idValues = buildUserIdValues(authUser.id);
    await Promise.all([
      (prisma as any)
        .$runCommandRaw({
          update: "DailyLogin",
          updates: [
            {
              q: { $or: [{ userId: { $in: idValues } }, { studentId: { $in: idValues } }] },
              u: { $set: { studentName: resolvedName } },
              multi: true,
            },
          ],
        })
        .catch(() => {}),
      (prisma as any)
        .$runCommandRaw({
          update: "StudentWarningSummaries",
          updates: [
            {
              q: { userId: authUser.id },
              u: { $set: { userName: resolvedName } },
            },
          ],
        })
        .catch(() => {}),
    ]);
  }

  notifyAnalyticsUpdated();

  const { password: _, ...userSafe } = updated;
  res.status(200).json(new ApiResponse(200, { ...userSafe, ...resolveNameAndInitials(updated) }, "Profile updated"));
});

export const getUserSettings = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const doc = await fetchUserSettingsDoc(authUser.id);
  const result = {
    userId: authUser.id,
    focusSubject: doc?.focusSubject || "Clinical Chemistry",
    targetExamDate: parseMongoDateValue(doc?.targetExamDate)?.toISOString() || null,
    targetBatch: doc?.targetBatch || "",
    school: doc?.school || "",
    dailyQuota: Number(doc?.dailyQuota || 20),
    defaultDifficulty: doc?.defaultDifficulty || "MEDIUM",
    arenaNickname: doc?.arenaNickname || "",
    avatarGender: doc?.avatarGender || "male",
    hasCompletedArenaOnboarding: Boolean(doc?.hasCompletedArenaOnboarding),
  };

  res.status(200).json(new ApiResponse(200, result, "User settings retrieved"));
});

export const saveUserSettings = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const {
    focusSubject,
    targetExamDate,
    targetBatch,
    school,
    dailyQuota,
    defaultDifficulty,
  } = req.body;

  const updateSet: Record<string, any> = {
    updatedAt: new Date(),
  };
  if (focusSubject !== undefined) updateSet.focusSubject = focusSubject;
  if (targetExamDate !== undefined) {
    updateSet.targetExamDate = targetExamDate ? new Date(targetExamDate) : null;
  }
  if (targetBatch !== undefined) updateSet.targetBatch = targetBatch;
  if (school !== undefined) updateSet.school = school;
  if (dailyQuota !== undefined) updateSet.dailyQuota = Math.max(5, Number(dailyQuota) || 20);
  if (defaultDifficulty !== undefined) updateSet.defaultDifficulty = defaultDifficulty;

  if (typeof (prisma as any).$runCommandRaw === "function") {
    await (prisma as any).$runCommandRaw({
      update: "UserSettings",
      updates: [
        {
          q: { userId: { $in: buildUserIdValues(authUser.id) } },
          u: {
            $set: updateSet,
            $setOnInsert: { userId: authUser.id, createdAt: new Date() },
          },
          upsert: true,
        },
      ],
    });
  }

  notifyAnalyticsUpdated();
  res.status(200).json(new ApiResponse(200, { success: true, ...updateSet }, "Settings saved"));
});

export const saveArenaOnboarding = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { arenaNickname, nickname, avatarGender = "male", dailyQuota } = req.body;
  const resolvedNickname = String(arenaNickname || nickname || "").trim();
  if (!resolvedNickname) {
    throw new ApiError(400, "Arena nickname is required");
  }

  const updateFields: Record<string, any> = {
    arenaNickname: resolvedNickname,
    avatarGender,
    hasCompletedArenaOnboarding: true,
    updatedAt: new Date(),
  };
  if (dailyQuota !== undefined) {
    updateFields.dailyQuota = Math.max(5, Number(dailyQuota) || 20);
  }

  if (typeof (prisma as any).$runCommandRaw === "function") {
    await (prisma as any).$runCommandRaw({
      update: "UserSettings",
      updates: [
        {
          q: { userId: { $in: buildUserIdValues(authUser.id) } },
          u: {
            $set: updateFields,
            $setOnInsert: { userId: authUser.id, createdAt: new Date() },
          },
          upsert: true,
        },
      ],
    });
  }

  res.status(200).json(new ApiResponse(200, { success: true, ...updateFields }, "Arena onboarding saved"));
});

export const saveUserInventory = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { inventory = {}, equippedItem = null } = req.body;

  const updated = await prisma.user.update({
    where: { id: authUser.id },
    data: {
      inventory: typeof inventory === "string" ? inventory : JSON.stringify(inventory),
      equippedItem: equippedItem || "none",
    },
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        success: true,
        inventory: typeof inventory === "string" ? JSON.parse(inventory) : inventory,
        equippedItem: updated.equippedItem,
      },
      "Inventory updated"
    )
  );
});

export const purchaseReagent = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { itemId, cost = 0, newInventory } = req.body;
  if (!itemId) throw new ApiError(400, "itemId is required");

  const user = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (!user) throw new ApiError(404, "User not found");

  const currentXp = Number(user.xp || 0);
  const purchaseCost = Math.max(0, Number(cost) || 0);
  if (currentXp < purchaseCost) {
    throw new ApiError(400, "Insufficient XP to purchase this reagent");
  }

  const newXp = Math.max(0, currentXp - purchaseCost);
  const newLevel = getLevelFromXp(newXp);

  let currentInv: Record<string, number> = {};
  try {
    currentInv =
      typeof user.inventory === "string"
        ? JSON.parse(user.inventory || "{}")
        : (user.inventory as any) || {};
  } catch {
    currentInv = {};
  }

  const updatedInv = newInventory || {
    ...currentInv,
    [itemId]: (currentInv[itemId] || 0) + 1,
  };

  await prisma.user.update({
    where: { id: authUser.id },
    data: {
      xp: newXp,
      level: newLevel,
      inventory: JSON.stringify(updatedInv),
    },
  });

  notifyAnalyticsUpdated();

  res.status(200).json(
    new ApiResponse(
      200,
      { success: true, newXp, newLevel, inventory: updatedInv },
      "Reagent purchased"
    )
  );
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    throw new ApiError(400, "Valid current password and new password (min 6 chars) are required");
  }

  const user = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (!user) throw new ApiError(404, "User not found");

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw new ApiError(400, "Current password is incorrect");

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: authUser.id },
    data: { password: hashedPassword },
  });

  res.status(200).json(new ApiResponse(200, { success: true }, "Password updated successfully"));
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { password } = req.body || {};
  const user = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (!user) throw new ApiError(404, "User not found");

  if (password) {
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new ApiError(400, "Incorrect password");
  }

  if (typeof (prisma as any).$runCommandRaw === "function") {
    const idValues = buildUserIdValues(authUser.id);
    await Promise.all([
      (prisma as any).$runCommandRaw({ delete: "DailyLogin", deletes: [{ q: { userId: { $in: idValues } }, limit: 0 }] }).catch(() => {}),
      (prisma as any).$runCommandRaw({ delete: "UserSettings", deletes: [{ q: { userId: { $in: idValues } }, limit: 0 }] }).catch(() => {}),
      (prisma as any).$runCommandRaw({ delete: "UserSession", deletes: [{ q: { userId: { $in: idValues } }, limit: 0 }] }).catch(() => {}),
      (prisma as any).$runCommandRaw({ delete: "StudyNote", deletes: [{ q: { userId: { $in: idValues } }, limit: 0 }] }).catch(() => {}),
    ]);
  }

  await prisma.user.delete({ where: { id: authUser.id } });
  notifyAnalyticsUpdated();

  res.clearCookie("game_token", { path: "/" });
  res.clearCookie("user_id", { path: "/" });
  res.clearCookie("bq_session_token", { path: "/" });

  res.status(200).json(new ApiResponse(200, { success: true }, "Account permanently deleted"));
});

export const exportStudyData = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [user, settingsDoc, mongoPlans] = await Promise.all([
    prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        mastery: true,
        examResults: { orderBy: { timestamp: "desc" } },
        achievements: { orderBy: { timestamp: "desc" } },
        lessonCompletions: true,
        studyPlans: true,
      },
    }),
    fetchUserSettingsDoc(authUser.id),
    fetchMongoStudyPlans(authUser.id),
  ]);

  if (!user) throw new ApiError(404, "User not found");

  const { password: _, ...userSafe } = user;
  const payload = {
    exportedAt: new Date().toISOString(),
    profile: userSafe,
    settings: settingsDoc,
    studyPlans: mongoPlans.length > 0 ? mongoPlans : user.studyPlans,
  };

  res.status(200).json(new ApiResponse(200, { success: true, data: payload }, "Study data exported"));
});

export const getRankTiers = asyncHandler(async (_req: Request, res: Response) => {
  const rankTiers = await prisma.rankTier.findMany({
    where: { isActive: true },
    orderBy: { minLevel: "asc" },
  });
  res.status(200).json(new ApiResponse(200, rankTiers, "Rank tiers retrieved"));
});

export const getDailyLoginStatus = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const todayDate = getLocalTodayDateString(new Date());
  const nextResetIso = new Date(new Date().setHours(24, 0, 0, 0)).toISOString();

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { id: true, streak: true, createdAt: true },
  });
  if (!user) throw new ApiError(404, "User not found");

  const streakRes = await syncAndValidateUserStreak(prisma, user.id, user.streak || 0);

  let todayLogin: any = null;
  let mongoUser: any = null;

  if (typeof (prisma as any).$runCommandRaw === "function") {
    const [dlRes, uRes]: any[] = await Promise.all([
      (prisma as any)
        .$runCommandRaw({
          find: "DailyLogin",
          filter: buildDailyLoginFilter(user.id, todayDate),
          limit: 1,
        })
        .catch(() => null),
      (prisma as any)
        .$runCommandRaw({
          find: "User",
          filter: buildMongoIdFilter(user.id),
          limit: 1,
        })
        .catch(() => null),
    ]);
    todayLogin = dlRes?.cursor?.firstBatch?.[0] || null;
    mongoUser = uRes?.cursor?.firstBatch?.[0] || null;
  }

  const hasLoggedInToday = Boolean(todayLogin);
  const hasClaimedToday = Boolean(todayLogin?.claimedReward || todayLogin?.rewardClaimed);
  const currentStreak = Math.max(
    streakRes.streak,
    Number(todayLogin?.consecutiveStreak || todayLogin?.loginStreak || 0),
    Number(mongoUser?.loginStreak || 0)
  );
  const highestStreak = Math.max(currentStreak, Number(mongoUser?.highestLoginStreak || currentStreak));
  const totalLogins = Number(mongoUser?.totalLoginDays || (currentStreak > 0 ? currentStreak : 0));
  const currentCycleDay = calculateCycleDay(Math.max(1, currentStreak));
  const todayReward = DAILY_LOGIN_REWARDS[currentCycleDay - 1] || DAILY_LOGIN_REWARDS[0];

  const cycleRewards = DAILY_LOGIN_REWARDS.map((r) => {
    let status: "claimed" | "available" | "locked" = "locked";
    if (r.day < currentCycleDay) status = "claimed";
    else if (r.day === currentCycleDay) status = hasClaimedToday ? "claimed" : "available";
    return {
      ...r,
      status,
      isToday: r.day === currentCycleDay,
    };
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        success: true,
        isLoggedIn: true,
        todayDate,
        currentStreak,
        highestStreak,
        totalLogins,
        hasLoggedInToday,
        hasClaimedToday,
        currentCycleDay,
        todayReward,
        cycleRewards,
        lastLoginAt: parseMongoDateValue(mongoUser?.lastLoginAt)?.toISOString(),
        nextResetIso,
        streak: currentStreak,
        canClaim: !hasClaimedToday,
        day: currentCycleDay,
      },
      "Daily login status"
    )
  );
});

export const recordDailyLogin = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const todayDate = getLocalTodayDateString(new Date());
  const user = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (!user) throw new ApiError(404, "User not found");

  let existingToday: any = null;
  let mongoUser: any = null;

  if (typeof (prisma as any).$runCommandRaw === "function") {
    const [dlRes, uRes]: any[] = await Promise.all([
      (prisma as any)
        .$runCommandRaw({
          find: "DailyLogin",
          filter: buildDailyLoginFilter(user.id, todayDate),
          limit: 1,
        })
        .catch(() => null),
      (prisma as any)
        .$runCommandRaw({
          find: "User",
          filter: buildMongoIdFilter(user.id),
          limit: 1,
        })
        .catch(() => null),
    ]);
    existingToday = dlRes?.cursor?.firstBatch?.[0] || null;
    mongoUser = uRes?.cursor?.firstBatch?.[0] || null;
  }

  let currentStreak = Number(mongoUser?.loginStreak ?? user.streak ?? 0);
  const lastLoginDate = mongoUser?.lastLoginDate;
  let totalLogins = Number(mongoUser?.totalLoginDays ?? 0);
  let highestStreak = Number(mongoUser?.highestLoginStreak ?? currentStreak);

  if (!existingToday) {
    if (!lastLoginDate) {
      currentStreak = 1;
      totalLogins = Math.max(1, totalLogins + 1);
    } else {
      const prev = new Date(`${lastLoginDate}T00:00:00`);
      const now = new Date(`${todayDate}T00:00:00`);
      const daysDiff = Math.round((now.getTime() - prev.getTime()) / 86_400_000);
      if (daysDiff === 1) {
        currentStreak += 1;
        totalLogins += 1;
      } else if (daysDiff === 0) {
        currentStreak = Math.max(1, currentStreak);
      } else {
        currentStreak = 1;
        totalLogins += 1;
      }
    }
    highestStreak = Math.max(highestStreak, currentStreak);

    if (typeof (prisma as any).$runCommandRaw === "function") {
      await Promise.all([
        (prisma as any)
          .$runCommandRaw({
            insert: "DailyLogin",
            documents: [
              {
                userId: user.id,
                studentName: user.name,
                studentEmail: user.email,
                dateKey: todayDate,
                consecutiveStreak: currentStreak,
                claimedReward: false,
                rewardXp: 0,
                loginCountToday: 1,
                lastActiveAt: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ],
          })
          .catch(() => {}),
        (prisma as any)
          .$runCommandRaw({
            update: "User",
            updates: [
              {
                q: buildMongoIdFilter(user.id),
                u: {
                  $set: {
                    loginStreak: currentStreak,
                    lastLoginDate: todayDate,
                    lastLoginAt: new Date(),
                    totalLoginDays: totalLogins,
                    highestLoginStreak: highestStreak,
                  },
                },
              },
            ],
          })
          .catch(() => {}),
      ]);
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { streak: currentStreak, lastContactedAt: new Date() },
    });
  } else {
    currentStreak = Number(existingToday.consecutiveStreak || existingToday.loginStreak || currentStreak || 1);
    if (typeof (prisma as any).$runCommandRaw === "function") {
      await (prisma as any)
        .$runCommandRaw({
          update: "DailyLogin",
          updates: [
            {
              q: buildDailyLoginFilter(user.id, todayDate),
              u: {
                $set: { lastActiveAt: new Date(), updatedAt: new Date() },
                $inc: { loginCountToday: 1 },
              },
              multi: true,
            },
          ],
        })
        .catch(() => {});
    }
  }

  res.status(200).json(new ApiResponse(200, { success: true, streak: currentStreak, todayDate }, "Daily login recorded"));
});

export const claimDailyLoginReward = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const user = await prisma.user.findUnique({ where: { id: authUser.id } });
  if (!user) throw new ApiError(404, "User not found");

  const todayDate = getLocalTodayDateString(new Date());
  let todayLogin: any = null;
  if (typeof (prisma as any).$runCommandRaw === "function") {
    const dlRes: any = await (prisma as any)
      .$runCommandRaw({
        find: "DailyLogin",
        filter: buildDailyLoginFilter(user.id, todayDate),
        limit: 1,
      })
      .catch(() => null);
    todayLogin = dlRes?.cursor?.firstBatch?.[0] || null;
  }

  if (todayLogin && (todayLogin.claimedReward || todayLogin.rewardClaimed)) {
    throw new ApiError(400, "Daily reward already claimed today");
  }

  const currentStreak = Math.max(
    1,
    Number(todayLogin?.consecutiveStreak || todayLogin?.loginStreak || user.streak || 1)
  );
  const cycleDay = calculateCycleDay(currentStreak);
  const rewardTier = DAILY_LOGIN_REWARDS[cycleDay - 1] || DAILY_LOGIN_REWARDS[0];

  const updatedXp = Number(user.xp || 0) + rewardTier.xp;
  const updatedLevel = getLevelFromXp(updatedXp);

  const existingBadges = await prisma.achievement
    .findMany({
      where: { userId: user.id, badge: { in: ["streak-7", "streak-14", "streak-30"] } },
      select: { badge: true },
    })
    .catch(() => []);
  const owned = new Set(existingBadges.map((b) => b.badge));

  let earnedBadge: string | undefined;
  if (currentStreak >= 30 && !owned.has("streak-30")) earnedBadge = "streak-30";
  else if (currentStreak >= 14 && !owned.has("streak-14")) earnedBadge = "streak-14";
  else if (currentStreak >= 7 && !owned.has("streak-7")) earnedBadge = "streak-7";

  await Promise.all([
    prisma.user.update({
      where: { id: user.id },
      data: { xp: updatedXp, level: updatedLevel, streak: currentStreak },
    }),
    prisma.achievement
      .create({
        data: {
          userId: user.id,
          task: earnedBadge
            ? `Daily Streak Milestone Reward: Day ${currentStreak} Streak`
            : `Daily Check-In Reward: Day ${cycleDay} Streak`,
          type: "quest",
          ...(earnedBadge ? { badge: earnedBadge } : {}),
          xp: rewardTier.xp,
          confidenceLevel: "Unyielding",
          questMode: "learning",
          subject: "Daily Attendance",
        },
      })
      .catch(() => {}),
    typeof (prisma as any).$runCommandRaw === "function"
      ? (prisma as any)
          .$runCommandRaw({
            update: "DailyLogin",
            updates: [
              {
                q: buildDailyLoginFilter(user.id, todayDate),
                u: {
                  $set: {
                    studentName: user.name,
                    studentEmail: user.email,
                    dateKey: todayDate,
                    claimedReward: true,
                    rewardXp: rewardTier.xp,
                    consecutiveStreak: currentStreak,
                    lastActiveAt: new Date(),
                    updatedAt: new Date(),
                  },
                  $setOnInsert: { userId: user.id, createdAt: new Date() },
                },
                upsert: true,
              },
            ],
          })
          .catch(() => {})
      : Promise.resolve(),
  ]);

  notifyAnalyticsUpdated();

  res.status(200).json(
    new ApiResponse(
      200,
      {
        success: true,
        reward: rewardTier,
        currentStreak,
        newXp: updatedXp,
        newLevel: updatedLevel,
        earnedBadge,
      },
      "Daily login reward claimed"
    )
  );
});

export const getDailyMissions = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [user, todayExams, todayLessons, settingsDoc, mongoPlans] = await Promise.all([
    prisma.user.findUnique({ where: { id: authUser.id }, select: { streak: true } }),
    prisma.examResult.findMany({
      where: { userId: authUser.id, timestamp: { gte: todayStart } },
      select: { subject: true, total: true, score: true },
    }),
    prisma.lessonCompletion.count({
      where: { userId: authUser.id, status: "completed", updatedAt: { gte: todayStart } },
    }),
    fetchUserSettingsDoc(authUser.id),
    fetchMongoStudyPlans(authUser.id),
  ]);

  const dailyQuota = Number(settingsDoc?.dailyQuota || 20);
  const focusSubject = mongoPlans[0]?.subject || settingsDoc?.focusSubject || "Clinical Chemistry";
  const todayQuestions = todayExams.reduce((sum, e) => sum + (e.total || 0), 0);

  const missions = [
    {
      id: "daily-quota",
      title: `Answer ${dailyQuota} Board Questions`,
      description: `Complete ${dailyQuota} practice or arena questions today`,
      progress: Math.min(dailyQuota, todayQuestions),
      target: dailyQuota,
      completed: todayQuestions >= dailyQuota,
      xpReward: 150,
    },
    {
      id: "focus-subject-quest",
      title: `Train in ${focusSubject}`,
      description: `Finish at least 1 Quest or Exam in ${focusSubject}`,
      progress: todayExams.filter((e) => (e.subject || "").toLowerCase().includes(focusSubject.toLowerCase().split(" ")[0])).length,
      target: 1,
      completed: todayExams.some((e) => (e.subject || "").toLowerCase().includes(focusSubject.toLowerCase().split(" ")[0])),
      xpReward: 100,
    },
    {
      id: "daily-lesson",
      title: "Complete a Syllabus Lesson",
      description: "Read and mark 1 study module completed today",
      progress: Math.min(1, todayLessons),
      target: 1,
      completed: todayLessons >= 1,
      xpReward: 75,
    },
    {
      id: "keep-streak",
      title: "Maintain Active Study Streak",
      description: `Keep your ${Math.max(1, user?.streak || 1)}-day consistency streak alive`,
      progress: (user?.streak || 0) >= 1 ? 1 : 0,
      target: 1,
      completed: (user?.streak || 0) >= 1,
      xpReward: 50,
    },
  ];

  res.status(200).json(new ApiResponse(200, missions, "Daily missions generated"));
});

export const getActiveSessions = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const currentSessionId = req.cookies?.bq_session_token || (req.headers["x-session-id"] as string) || "";
  let sessions: any[] = [];

  if (typeof (prisma as any).$runCommandRaw === "function") {
    const raw: any = await (prisma as any)
      .$runCommandRaw({
        find: "UserSession",
        filter: { userId: { $in: buildUserIdValues(authUser.id) } },
        sort: { lastActive: -1 },
        batchSize: 50,
      })
      .catch(() => null);
    sessions = (raw?.cursor?.firstBatch || []).map((s: any) => ({
      id: extractMongoId(s._id),
      sessionId: s.sessionId,
      deviceName: s.deviceName || "Web Client",
      os: s.os || "Desktop",
      browser: s.browser || "Browser",
      lastActive: parseMongoDateValue(s.lastActive)?.toISOString() || new Date().toISOString(),
      createdAt: parseMongoDateValue(s.createdAt)?.toISOString() || new Date().toISOString(),
      isCurrent: Boolean(currentSessionId && s.sessionId === currentSessionId),
    }));
  }

  res.status(200).json(new ApiResponse(200, { success: true, sessions }, "Active sessions retrieved"));
});

export const trackActiveSession = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const ua = req.headers["user-agent"] || "Unknown Device";
  let os = "Desktop PC";
  if (/windows/i.test(ua)) os = "Windows PC";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS";
  else if (/iphone|ipad/i.test(ua)) os = "iOS Device";
  else if (/android/i.test(ua)) os = "Android Device";

  let browser = "Web Client";
  if (/edg/i.test(ua)) browser = "Microsoft Edge";
  else if (/chrome|crios/i.test(ua)) browser = "Google Chrome";
  else if (/firefox/i.test(ua)) browser = "Mozilla Firefox";
  else if (/safari/i.test(ua)) browser = "Apple Safari";

  const sessionId =
    req.cookies?.bq_session_token ||
    (req.body?.sessionId as string) ||
    `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  if (typeof (prisma as any).$runCommandRaw === "function") {
    await (prisma as any)
      .$runCommandRaw({
        update: "UserSession",
        updates: [
          {
            q: { userId: { $in: buildUserIdValues(authUser.id) }, sessionId },
            u: {
              $set: {
                userId: authUser.id,
                sessionId,
                deviceName: `${os} • ${browser}`,
                os,
                browser,
                userAgent: ua,
                lastActive: new Date(),
                updatedAt: new Date(),
              },
              $setOnInsert: { createdAt: new Date() },
            },
            upsert: true,
          },
        ],
      })
      .catch(() => {});
  }

  res.status(200).json(new ApiResponse(200, { success: true, sessionId }, "Session tracked"));
});

export const terminateSession = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { sessionId } = req.params;
  if (!sessionId) throw new ApiError(400, "sessionId is required");

  if (typeof (prisma as any).$runCommandRaw === "function") {
    await (prisma as any)
      .$runCommandRaw({
        delete: "UserSession",
        deletes: [
          {
            q: { userId: { $in: buildUserIdValues(authUser.id) }, sessionId },
            limit: 1,
          },
        ],
      })
      .catch(() => {});
  }

  res.status(200).json(new ApiResponse(200, { success: true }, "Session terminated"));
});

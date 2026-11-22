import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";

export const getUserStats = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [user, totalUsers] = await Promise.all([
    prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        mastery: true,
        userBadges: {
          include: { badge: true },
          orderBy: { unlockedAt: "desc" },
        },
        achievements: {
          orderBy: { timestamp: "desc" },
          take: 20,
        },
      },
    }),
    prisma.user.count(),
  ]);

  if (!user) throw new ApiError(404, "User not found");

  const totalProficiency = user.mastery.reduce((acc, m) => acc + (m.proficiency || 0), 0);
  const accuracy = user.mastery.length > 0 ? Math.round(totalProficiency / user.mastery.length) : 0;

  // Compute rank position
  const rankCount = await prisma.user.count({
    where: { xp: { gt: user.xp } },
  });

  const userRank = rankCount + 1;
  const rankingPercentage = Math.round(((totalUsers - rankCount) / Math.max(1, totalUsers)) * 100);

  const classYear = new Date(user.createdAt).getFullYear() - 1;
  const classString = `MedTech Class of ${classYear}`;

  const nameParts = (user.name || "").trim().split(/\s+/);
  const firstName = user.firstName || (nameParts.length > 1 ? nameParts.slice(0, -1).join(" ") : (nameParts[0] || ""));
  const lastName = user.lastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : "");

  const candidate = await prisma.reviewCenterCandidate.findFirst({
    where: {
      OR: [
        { studentId: user.id },
        { email: user.email },
      ],
    },
  }).catch(() => null);

  const reviewCenterEnrollment = candidate
    ? {
        isEnrolled: candidate.status === "ENROLLED" || candidate.status === "ACTIVE",
        companyName: candidate.companyName,
        schoolYear: candidate.schoolYear,
        batch: candidate.batch,
      }
    : {
        isEnrolled: false,
      };

  const responseData = {
    id: user.id,
    name: user.name,
    firstName,
    lastName,
    email: user.email,
    level: user.level,
    xp: user.xp,
    streak: user.streak,
    loginStreak: user.streak,
    inventory: typeof user.inventory === "string" ? JSON.parse(user.inventory || "{}") : user.inventory || {},
    equippedItem: user.equippedItem,
    location: user.location,
    avatarUrl: user.avatarUrl,
    rank: userRank,
    userRank,
    rankingPercentage,
    classString,
    accuracy,
    mastery: user.mastery,
    badges: user.userBadges.map((ub) => ub.badge).filter(Boolean),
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
    arenaNickname: user.equippedItem || "",
    avatarGender: "male",
    hasCompletedArenaOnboarding: true,
    dailyQuota: 20,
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

export const getLeaderboard = asyncHandler(async (_req: Request, res: Response) => {
  const topUsers = await prisma.user.findMany({
    take: 50,
    orderBy: { xp: "desc" },
    select: {
      id: true,
      name: true,
      level: true,
      xp: true,
      streak: true,
      avatarUrl: true,
      location: true,
    },
  });

  const formatted = topUsers.map((u, index) => ({
    rank: index + 1,
    ...u,
  }));

  res.status(200).json(
    new ApiResponse(
      200,
      { topUsers: formatted, currentUserRank: null },
      "Leaderboard retrieved successfully"
    )
  );
});

export const updateUserProfile = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { name, avatarUrl, location, equippedItem } = req.body;

  const updated = await prisma.user.update({
    where: { id: authUser.id },
    data: {
      ...(name && { name }),
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(location && { location }),
      ...(equippedItem !== undefined && { equippedItem }),
    },
  });

  res.status(200).json(new ApiResponse(200, updated, "Profile updated"));
});

export const getRankTiers = asyncHandler(async (_req: Request, res: Response) => {
  const rankTiers = await prisma.rankTier.findMany({
    orderBy: { minXp: "asc" },
  });
  res.status(200).json(new ApiResponse(200, rankTiers, "Rank tiers retrieved"));
});

export const getDailyLoginStatus = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { id: true, streak: true, lastContactedAt: true },
  });

  res.status(200).json(
    new ApiResponse(200, {
      streak: user?.streak || 1,
      canClaim: true,
      day: ((user?.streak || 1) % 7) || 7,
    }, "Daily login status")
  );
});

export const recordDailyLogin = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const user = await prisma.user.update({
    where: { id: authUser.id },
    data: {
      streak: { increment: 1 },
      lastContactedAt: new Date(),
    },
  });

  res.status(200).json(new ApiResponse(200, { streak: user.streak }, "Daily login recorded"));
});

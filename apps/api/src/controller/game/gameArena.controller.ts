import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";
import { notifyAnalyticsUpdated } from "../../services/admin/analytics.service";
import {
  buildUserIdValues,
  computeSubjectMetricsAndScorecard,
  computeTopicMasteryForStudent,
  getLevelFromXp,
  getStreakMultiplier,
  normalizeSubjectDomain,
  resolveNameAndInitials,
} from "../../services/shared/studentMetrics.engine";

function getIsoWeekKey(date: Date = new Date()): string {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = target.valueOf();
  target.setUTCMonth(0, 1);
  if (target.getUTCDay() !== 4) {
    target.setUTCMonth(0, 1 + ((4 - target.getUTCDay() + 7) % 7));
  }
  const weekNum = 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  return `${target.getUTCFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

async function resolveMatchingSubjectIds(subject?: string): Promise<string[]> {
  if (!subject) return [];
  const canon = normalizeSubjectDomain(subject);
  const allSubjects = await prisma.subject
    .findMany({ select: { id: true, name: true } })
    .catch(() => []);
  return allSubjects
    .filter((s) => normalizeSubjectDomain(s.name) === canon)
    .map((s) => s.id);
}

export const getSubjectTopics = asyncHandler(async (req: Request, res: Response) => {
  const subject = String(req.query.subject || "").trim();
  if (!subject) {
    return res.status(200).json(new ApiResponse(200, [], "No subject specified"));
  }

  const subjectIds = await resolveMatchingSubjectIds(subject);
  const questions = await prisma.question
    .findMany({
      where: {
        status: "APPROVED",
        ...(subjectIds.length > 0 ? { subjectId: { in: subjectIds } } : {}),
      },
      select: { topic: true },
    })
    .catch(() => []);

  const uniqueTopics = Array.from(
    new Set(questions.map((q) => (q.topic || "").trim()).filter(Boolean))
  ).sort();

  res.status(200).json(new ApiResponse(200, uniqueTopics, "Subject topics fetched"));
});

export const getQuestQuestions = asyncHandler(async (req: Request, res: Response) => {
  const { subject, mode = "learning", count = "50", difficulty, topic, topics } = req.query;
  const limit = Math.min(Math.max(parseInt(count as string, 10) || 50, 1), 100);

  const subjectIds = subject ? await resolveMatchingSubjectIds(String(subject)) : [];
  const validDiffs = ["EASY", "MEDIUM", "HARD"];
  const diffUpper = typeof difficulty === "string" ? difficulty.toUpperCase() : undefined;
  const filterDifficulty = diffUpper && validDiffs.includes(diffUpper) ? diffUpper : undefined;

  const topicList =
    typeof topics === "string" && topics.trim()
      ? topics.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

  const rawQuestions = await prisma.question.findMany({
    where: {
      ...(subjectIds.length > 0 && { subjectId: { in: subjectIds } }),
      ...(filterDifficulty && { difficulty: filterDifficulty as any }),
      ...(topic && { topic: { contains: String(topic), mode: "insensitive" } }),
      ...(topicList.length > 0 && { topic: { in: topicList } }),
      status: "APPROVED",
    },
    take: limit,
    include: { aiExplanation: true },
  });

  const difficultyOrder: Record<string, number> = { EASY: 1, MEDIUM: 2, HARD: 3 };
  const sortedQuestions = [...rawQuestions];

  if (mode === "test" || mode === "boss-battle") {
    sortedQuestions.sort(() => 0.5 - Math.random());
  } else if (mode === "learning" && !filterDifficulty) {
    sortedQuestions.sort((a, b) => {
      const diffA = difficultyOrder[String(a.difficulty || "EASY").toUpperCase()] || 1;
      const diffB = difficultyOrder[String(b.difficulty || "EASY").toUpperCase()] || 1;
      return diffA - diffB;
    });
  }

  const formatted = sortedQuestions.map((q: any) => {
    let rawOptions = Array.isArray(q.choices)
      ? q.choices
      : Array.isArray(q.options)
      ? q.options
      : [];
    if (rawOptions.length === 0 && q.type === "TRUE_FALSE") {
      rawOptions = ["True", "False"];
    }

    return {
      id: q.id,
      question: q.question,
      options: rawOptions,
      choices: rawOptions,
      choiceImages: Array.isArray(q.choiceImages) ? q.choiceImages : [],
      imageUrl: q.imageUrl || null,
      correctAnswer: q.correctAnswer,
      explanation: q.aiExplanation?.explanation || q.feedback || "",
      feedback: q.feedback || "",
      difficulty: String(q.difficulty || "EASY").toUpperCase(),
      cognitiveLevel: q.cognitiveLevel,
      isCaseStudy: q.isCaseStudy === true || q.isCaseStudy === "true",
      clinicalClue: q.clinicalClue || null,
      type: q.type || "MCQ",
      topic: q.topic || "",
    };
  });

  res.status(200).json(new ApiResponse(200, formatted, "Quest questions fetched"));
});

export const getNodeClears = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const clears = await prisma.questNodeCompletion.findMany({
    where: { userId: authUser.id },
  });

  const nodeClears: Record<string, { EASY: boolean; MEDIUM: boolean; HARD: boolean; easy: boolean; medium: boolean; hard: boolean }> = {};
  const nodeStars: Record<string, number> = {};
  for (const c of clears) {
    if (!nodeClears[c.nodeId]) {
      nodeClears[c.nodeId] = { EASY: false, MEDIUM: false, HARD: false, easy: false, medium: false, hard: false };
    }
    const diffUpper = String(c.difficulty || "EASY").toUpperCase();
    const diffLower = diffUpper.toLowerCase();
    if (diffUpper === "EASY" || diffUpper === "MEDIUM" || diffUpper === "HARD") {
      nodeClears[c.nodeId][diffUpper] = true;
      (nodeClears[c.nodeId] as any)[diffLower] = true;
    }
    nodeStars[c.nodeId] =
      (nodeClears[c.nodeId].EASY ? 1 : 0) +
      (nodeClears[c.nodeId].MEDIUM ? 1 : 0) +
      (nodeClears[c.nodeId].HARD ? 1 : 0);
  }

  res.status(200).json(
    new ApiResponse(
      200,
      { nodeClears, nodeStars },
      "Node clears fetched"
    )
  );
});

export const saveNodeClear = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { nodeId, difficulty = "EASY", subject = "General" } = req.body;
  if (!nodeId) throw new ApiError(400, "nodeId is required");

  const clear = await prisma.questNodeCompletion.upsert({
    where: {
      userId_nodeId_difficulty: {
        userId: authUser.id,
        nodeId,
        difficulty: String(difficulty).toUpperCase(),
      },
    },
    create: {
      userId: authUser.id,
      nodeId,
      difficulty: String(difficulty).toUpperCase(),
      subject: normalizeSubjectDomain(subject) || subject,
      status: "completed",
    },
    update: {
      status: "completed",
    },
  });

  res.status(200).json(new ApiResponse(200, clear, "Node clear recorded"));
});

async function recordQuestionAttemptsBatch(
  userId: string,
  userAnswers: Array<{ questionId: string; isCorrect: boolean; difficulty?: string }>
) {
  if (!Array.isArray(userAnswers) || userAnswers.length === 0) return;
  await Promise.all(
    userAnswers
      .filter((a) => a.questionId && /^[0-9a-fA-F]{24}$/.test(a.questionId))
      .map((a) =>
        (prisma as any).userQuestionAttempt
          .upsert({
            where: { userId_questionId: { userId, questionId: a.questionId } },
            create: {
              userId,
              questionId: a.questionId,
              attempts: 1,
              correct: a.isCorrect ? 1 : 0,
              lastAttempt: new Date(),
            },
            update: {
              attempts: { increment: 1 },
              ...(a.isCorrect ? { correct: { increment: 1 } } : {}),
              lastAttempt: new Date(),
            },
          })
          .catch(() => {})
      )
  );
}

export const recordPartialAnswers = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { userAnswers = [] } = req.body;
  await recordQuestionAttemptsBatch(authUser.id, userAnswers);
  res.status(200).json(new ApiResponse(200, { success: true }, "Partial answers recorded"));
});

export const completeQuest = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const {
    score = 0,
    totalQuestions = 5,
    confidenceLevel = "Steady",
    completionTime = 120,
    questMode = "learning",
    subject = "General",
    nodeId,
    difficulty = "MEDIUM",
    userAnswers = [],
    skipQuestionAttemptRecording = false,
  } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { id: true, xp: true, level: true, streak: true },
  });
  if (!user) throw new ApiError(404, "User not found");

  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
  const accuracy = (safeScore / safeTotal) * 100;
  const canonicalSubject = normalizeSubjectDomain(subject) || subject;

  const earnedBadgeSlugs: string[] = [];
  if (accuracy >= 100) earnedBadgeSlugs.push("master");
  else if (accuracy >= 80) earnedBadgeSlugs.push("gold");
  else if (accuracy >= 60) earnedBadgeSlugs.push("silver");
  else if (accuracy >= 40) earnedBadgeSlugs.push("bronze");
  if (Number(completionTime) < 120) earnedBadgeSlugs.push("speed");
  if ((user.streak || 0) >= 30) earnedBadgeSlugs.push("streak-30");
  else if ((user.streak || 0) >= 14) earnedBadgeSlugs.push("streak-14");
  else if ((user.streak || 0) >= 7) earnedBadgeSlugs.push("adept");

  const badgeXpMap: Record<string, number> = {
    bronze: 50,
    silver: 100,
    gold: 150,
    adept: 150,
    master: 250,
    "streak-7": 150,
    "streak-14": 200,
    "streak-30": 300,
    speed: 75,
  };
  const badgeXpBonus = earnedBadgeSlugs.reduce((s, slug) => s + (badgeXpMap[slug] || 50), 0);
  const { multiplier: streakMul } = getStreakMultiplier(user.streak || 0);
  const confMul = confidenceLevel === "Unyielding" ? 1.5 : confidenceLevel === "Steady" ? 1.25 : 1.0;

  const baseXp = safeScore * 50;
  const xpEarned = Math.max(10, Math.round((baseXp * streakMul + badgeXpBonus) * confMul));

  const newTotalXp = Number(user.xp || 0) + xpEarned;
  const newLevel = getLevelFromXp(newTotalXp);

  await Promise.all([
    prisma.user.update({
      where: { id: user.id },
      data: { xp: newTotalXp, level: newLevel },
    }),
    prisma.examResult.create({
      data: {
        userId: user.id,
        score: safeScore,
        total: safeTotal,
        accuracy: Math.round(accuracy * 10) / 10,
        subject: canonicalSubject,
      },
    }),
    prisma.achievement.create({
      data: {
        userId: user.id,
        task: `Completed ${canonicalSubject} (${questMode})`,
        type: questMode === "test" ? "exam" : "quest",
        badge: earnedBadgeSlugs[0] || null,
        xp: xpEarned,
        accuracy: Math.round(accuracy * 10) / 10,
        confidenceLevel,
        questMode,
        subject: canonicalSubject,
      },
    }),
    !skipQuestionAttemptRecording
      ? recordQuestionAttemptsBatch(user.id, userAnswers)
      : Promise.resolve(),
    ...(nodeId && safeScore > safeTotal / 2
      ? [
          prisma.questNodeCompletion
            .upsert({
              where: {
                userId_nodeId_difficulty: {
                  userId: user.id,
                  nodeId,
                  difficulty: String(difficulty).toUpperCase(),
                },
              },
              create: {
                userId: user.id,
                nodeId,
                difficulty: String(difficulty).toUpperCase(),
                subject: canonicalSubject,
                status: "completed",
              },
              update: { status: "completed" },
            })
            .catch(() => {}),
        ]
      : []),
  ]);

  // Sync canonical SubjectMastery using the SSoT engine
  const [freshUser, dbSubjects, topicMastery] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      include: {
        mastery: true,
        examResults: true,
        lessonCompletions: true,
        achievements: true,
        studyPlans: true,
      },
    }),
    prisma.subject
      .findMany({
        select: { id: true, name: true, modules: { select: { id: true, isPublished: true } } },
      })
      .catch(() => []),
    computeTopicMasteryForStudent(prisma, user.id).catch(() => null),
  ]);

  if (freshUser) {
    const perf = computeSubjectMetricsAndScorecard({
      student: freshUser,
      dbSubjects,
      questionCountsBySubject: topicMastery?.questionCountsBySubject,
      topicBreakdownBySubject: topicMastery?.breakdownMap,
    });
    const matched = perf.subjectMetrics.find(
      (m) => normalizeSubjectDomain(m.subject) === canonicalSubject
    );
    if (matched) {
      await prisma.subjectMastery
        .upsert({
          where: { userId_subject: { userId: user.id, subject: matched.subject } },
          create: {
            userId: user.id,
            subject: matched.subject,
            proficiency: matched.proficiency,
            status: matched.masteryStatus,
            minScore: safeScore,
          },
          update: {
            proficiency: matched.proficiency,
            status: matched.masteryStatus,
            minScore: safeScore,
          },
        })
        .catch(() => {});
    }
  }

  notifyAnalyticsUpdated();

  res.status(200).json(
    new ApiResponse(
      200,
      {
        success: true,
        xpEarned,
        totalXp: xpEarned,
        totalXP: newTotalXp,
        newTotalXp,
        newLevel,
        level: newLevel,
        earnedBadges: earnedBadgeSlugs,
        victory: safeScore > safeTotal / 2,
        message: "Quest completed successfully",
      },
      "Quest completed successfully"
    )
  );
});

export const logIntegrityIncident = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const {
    subject = "Arena",
    nodeId = "arena",
    quizMode = "quest",
    incidentType = "TAB_SWITCH",
    strikeCount = 1,
    details = "",
  } = req.body;

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { id: true, name: true, firstName: true, lastName: true, email: true },
  });
  if (!user) throw new ApiError(404, "User not found");

  const nameInfo = resolveNameAndInitials(user);
  const weekKey = getIsoWeekKey(new Date());
  const normalizedSubject = normalizeSubjectDomain(subject) || subject;

  const incident = await (prisma as any).studentWarningIncident
    .create({
      data: {
        userId: user.id,
        userName: nameInfo.name,
        userEmail: user.email,
        subject: normalizedSubject,
        nodeId,
        quizMode,
        incidentType,
        strikeCount: Number(strikeCount) || 1,
        details,
        weekKey,
      },
    })
    .catch(() => null);

  const existingSummary = await (prisma as any).studentWarningSummary
    .findUnique({ where: { userId: user.id } })
    .catch(() => null);

  const isSameWeek = existingSummary?.currentWeekKey === weekKey;
  const nextAllTime = (existingSummary?.allTimeWarnings || 0) + 1;
  const nextWeekly = isSameWeek ? (existingSummary?.weeklyWarnings || 0) + 1 : 1;

  const incField =
    incidentType === "FULLSCREEN_EXIT"
      ? "fullscreenExits"
      : incidentType === "SCREENSHOT_ATTEMPT"
      ? "screenshots"
      : incidentType === "COPY_ATTEMPT"
      ? "copyAttempts"
      : "tabSwitches";

  const weeklyIncField =
    incidentType === "FULLSCREEN_EXIT"
      ? "weeklyFullscreenExits"
      : incidentType === "SCREENSHOT_ATTEMPT"
      ? "weeklyScreenshots"
      : incidentType === "COPY_ATTEMPT"
      ? "weeklyCopyAttempts"
      : "weeklyTabSwitches";

  const riskLevel = nextAllTime >= 6 ? "HIGH" : nextAllTime >= 3 ? "MEDIUM" : "LOW";
  const weeklyRiskLevel = nextWeekly >= 6 ? "HIGH" : nextWeekly >= 3 ? "MEDIUM" : "LOW";
  const prevSubjects: string[] = Array.isArray(existingSummary?.subjectsAffected)
    ? existingSummary.subjectsAffected
    : [];
  const subjectsAffected = Array.from(new Set([...prevSubjects, normalizedSubject]));

  await (prisma as any).studentWarningSummary
    .upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        userName: nameInfo.name,
        userEmail: user.email,
        currentWeekKey: weekKey,
        weekStartDate: new Date(),
        weeklyWarnings: 1,
        [weeklyIncField]: 1,
        weeklyRiskLevel: "LOW",
        allTimeWarnings: 1,
        totalWarnings: 1,
        [incField]: 1,
        riskLevel: "LOW",
        lastIncidentType: incidentType,
        lastIncidentAt: new Date(),
        subjectsAffected,
      },
      update: {
        userName: nameInfo.name,
        currentWeekKey: weekKey,
        weeklyWarnings: nextWeekly,
        [weeklyIncField]: isSameWeek ? ((existingSummary?.[weeklyIncField] || 0) + 1) : 1,
        weeklyRiskLevel,
        allTimeWarnings: nextAllTime,
        totalWarnings: nextAllTime,
        [incField]: (existingSummary?.[incField] || 0) + 1,
        riskLevel,
        lastIncidentType: incidentType,
        lastIncidentAt: new Date(),
        subjectsAffected,
      },
    })
    .catch(() => {});

  notifyAnalyticsUpdated();

  res.status(200).json(new ApiResponse(200, { success: true, incident }, "Integrity incident logged"));
});

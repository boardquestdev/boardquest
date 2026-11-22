import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";

export const getQuestQuestions = asyncHandler(async (req: Request, res: Response) => {
  const { subject, mode = "learning", count = "50", difficulty, topic } = req.query;
  const limit = Math.min(Math.max(parseInt(count as string, 10) || 50, 1), 100);

  // Match subject by name containing the subject string
  let subjectId: string | undefined;
  if (subject) {
    const subjectRecord = await prisma.subject.findFirst({
      where: {
        name: { contains: subject as string, mode: "insensitive" },
      },
    });
    if (subjectRecord) {
      subjectId = subjectRecord.id;
    }
  }

  // Determine difficulty filter: only filter if an explicit EASY / MEDIUM / HARD is requested
  const validDiffs = ["EASY", "MEDIUM", "HARD"];
  const diffUpper = typeof difficulty === "string" ? difficulty.toUpperCase() : undefined;
  const filterDifficulty = diffUpper && validDiffs.includes(diffUpper) ? diffUpper : undefined;

  const rawQuestions = await prisma.question.findMany({
    where: {
      ...(subjectId && { subjectId }),
      ...(filterDifficulty && { difficulty: filterDifficulty as any }),
      ...(topic && { topic: { contains: topic as string, mode: "insensitive" } }),
      status: "APPROVED",
    },
    take: limit,
    include: {
      aiExplanation: true,
    },
  });

  const difficultyOrder: Record<string, number> = {
    EASY: 1,
    MEDIUM: 2,
    HARD: 3,
  };

  // Sort questions: if learning mode, Wave 1 (EASY) -> Wave 2 (MEDIUM) -> Wave 3 (HARD)
  // if test mode, randomize
  let sortedQuestions = [...rawQuestions];
  if (mode === "test") {
    sortedQuestions.sort(() => 0.5 - Math.random());
  } else if (mode === "learning" && !filterDifficulty) {
    sortedQuestions.sort((a, b) => {
      const diffA = difficultyOrder[String(a.difficulty || "EASY").toUpperCase()] || 1;
      const diffB = difficultyOrder[String(b.difficulty || "EASY").toUpperCase()] || 1;
      return diffA - diffB;
    });
  }

  // Format questions to match QuizInterface.tsx Question type:
  // Must provide `options: string[]` along with `choices: string[]`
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

  const nodeMap: Record<string, { easy: boolean; medium: boolean; hard: boolean; stars: number }> = {};
  for (const c of clears) {
    if (!nodeMap[c.nodeId]) {
      nodeMap[c.nodeId] = { easy: false, medium: false, hard: false, stars: 3 };
    }
    const diff = (c.difficulty || "EASY").toLowerCase() as "easy" | "medium" | "hard";
    if (diff in nodeMap[c.nodeId]) {
      nodeMap[c.nodeId][diff] = true;
    }
  }

  res.status(200).json(new ApiResponse(200, nodeMap, "Node clears fetched"));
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
        difficulty: difficulty as any,
      },
    },
    create: {
      userId: authUser.id,
      nodeId,
      difficulty: difficulty as any,
      subject,
      status: "completed",
    },
    update: {
      status: "completed",
    },
  });

  res.status(200).json(new ApiResponse(200, clear, "Node clear recorded"));
});

export const completeQuest = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { score = 0, totalQuestions = 5, subject, nodeId, difficulty = "MEDIUM" } = req.body;

  const xpEarned = Math.max(score * 20, 10);

  // Update user XP
  const updatedUser = await prisma.user.update({
    where: { id: authUser.id },
    data: {
      xp: { increment: xpEarned },
    },
  });

  // Calculate new level (100 XP per level scaling)
  const newLevel = Math.floor(updatedUser.xp / 100) + 1;
  if (newLevel !== updatedUser.level) {
    await prisma.user.update({
      where: { id: authUser.id },
      data: { level: newLevel },
    });
  }

  // Update mastery
  if (subject) {
    const proficiency = Math.min(Math.round((score / Math.max(totalQuestions, 1)) * 100), 100);
    await prisma.subjectMastery.upsert({
      where: {
        userId_subject: {
          userId: authUser.id,
          subject,
        },
      },
      create: {
        userId: authUser.id,
        subject,
        proficiency,
        minScore: score,
        status: proficiency >= 75 ? "Mastered" : "In Training",
      },
      update: {
        proficiency,
        minScore: { set: score },
        status: proficiency >= 75 ? "Mastered" : "In Training",
      },
    }).catch(() => {});
  }

  // Record node clear if victory
  if (nodeId && score > totalQuestions / 2) {
    await prisma.questNodeCompletion.upsert({
      where: {
        userId_nodeId_difficulty: {
          userId: authUser.id,
          nodeId,
          difficulty: difficulty as any,
        },
      },
      create: {
        userId: authUser.id,
        nodeId,
        difficulty: difficulty as any,
        subject: subject || "General",
        status: "completed",
      },
      update: {
        status: "completed",
      },
    }).catch(() => {});
  }

  res.status(200).json(
    new ApiResponse(200, {
      xpEarned,
      totalXP: updatedUser.xp,
      level: newLevel,
      victory: score > totalQuestions / 2,
    }, "Quest completed successfully")
  );
});

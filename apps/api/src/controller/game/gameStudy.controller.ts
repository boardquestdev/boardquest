import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  try {
    const subjects = await prisma.subject.findMany({
      select: {
        id: true,
        name: true,
        icon: true,
      },
      orderBy: { createdAt: "asc" },
    });

    if (subjects && subjects.length > 0) {
      const categories = subjects.map((s) => ({
        id: s.id,
        name: s.name,
        icon: s.icon || s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      }));
      return res.status(200).json(new ApiResponse(200, categories, "Categories fetched"));
    }
  } catch (err) {
    console.warn("Failed to fetch subjects from DB, returning default subjects:", err);
  }

  // Fallback default core BoardQuest subjects
  const defaultCategories = [
    { id: "clinchem", name: "Clinical Chemistry", icon: "clinchem" },
    { id: "microbio", name: "Microbiology", icon: "microbio" },
    { id: "hema", name: "Hematology", icon: "hema" },
    { id: "immunohema", name: "Immunology & Serology", icon: "immunohema" },
    { id: "clinmicro", name: "Clinical Microscopy", icon: "clinmicro" },
    { id: "hispatho", name: "Histopathology & MT Laws", icon: "hispatho" },
  ];

  res.status(200).json(new ApiResponse(200, defaultCategories, "Default categories fetched"));
});

export const getCurriculumLessons = asyncHandler(async (req: Request, res: Response) => {
  const { subject } = req.query;

  const modules = await prisma.learningModule.findMany({
    where: {
      ...(subject && {
        subject: {
          name: { equals: subject as string, mode: "insensitive" },
        },
      }),
    },
    include: {
      subject: true,
    },
  });

  res.status(200).json(new ApiResponse(200, modules, "Curriculum lessons fetched"));
});

export const getUserLessonCompletions = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const completions = await prisma.lessonCompletion.findMany({
    where: { userId: authUser.id },
  });

  const completionMap: Record<string, string> = {};
  for (const c of completions) {
    completionMap[c.lessonId] = c.status || "completed";
  }

  res.status(200).json(new ApiResponse(200, completionMap, "Lesson completions fetched"));
});

export const updateLessonStatus = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { lessonId, subject = "General", status = "completed" } = req.body;
  if (!lessonId) throw new ApiError(400, "lessonId is required");

  const result = await prisma.lessonCompletion.upsert({
    where: {
      userId_lessonId: {
        userId: authUser.id,
        lessonId,
      },
    },
    create: {
      userId: authUser.id,
      lessonId,
      subject,
      status,
    },
    update: {
      status,
    },
  });

  res.status(200).json(new ApiResponse(200, result, "Lesson status updated"));
});

export const getSubjectMetrics = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const mastery = await prisma.subjectMastery.findMany({
    where: { userId: authUser.id },
  });

  res.status(200).json(new ApiResponse(200, mastery, "Subject metrics fetched"));
});

export const getStudyPlans = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const plans = await prisma.studyPlan.findMany({
    where: { userId: authUser.id },
  });

  res.status(200).json(new ApiResponse(200, plans, "Study plans fetched"));
});

export const saveStudyPlan = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { subject, targetScore, examDate, notes } = req.body;

  const plan = await prisma.studyPlan.upsert({
    where: {
      userId_subject: {
        userId: authUser.id,
        subject,
      },
    },
    create: {
      userId: authUser.id,
      subject,
      targetScore: targetScore || 80,
      examDate: examDate ? new Date(examDate) : null,
      notes: notes || "",
    },
    update: {
      targetScore: targetScore || 80,
      examDate: examDate ? new Date(examDate) : null,
      notes: notes || "",
    },
  });

  res.status(200).json(new ApiResponse(200, plan, "Study plan saved"));
});

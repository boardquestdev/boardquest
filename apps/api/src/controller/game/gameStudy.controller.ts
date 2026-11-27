import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";
import { notifyAnalyticsUpdated } from "../../services/admin/analytics.service";
import {
  OFFICIAL_DISCIPLINES,
  buildUserIdValues,
  computeSubjectMetricsAndScorecard,
  computeTopicMasteryForStudent,
  extractMongoId,
  normalizeSubjectDomain,
  parseMongoDateValue,
  resolveNameAndInitials,
} from "../../services/shared/studentMetrics.engine";

async function syncSubjectMasteryForUser(userId: string, subject?: string) {
  try {
    const [user, dbSubjects, topicMastery] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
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
          select: {
            id: true,
            name: true,
            modules: { select: { id: true, isPublished: true } },
          },
        })
        .catch(() => []),
      computeTopicMasteryForStudent(prisma, userId).catch(() => null),
    ]);

    if (!user) return;

    const perf = computeSubjectMetricsAndScorecard({
      student: user,
      dbSubjects,
      questionCountsBySubject: topicMastery?.questionCountsBySubject,
      topicBreakdownBySubject: topicMastery?.breakdownMap,
    });

    const targetCanon = subject ? normalizeSubjectDomain(subject) : null;
    const toSync = targetCanon
      ? perf.subjectMetrics.filter(
          (m) => normalizeSubjectDomain(m.subject) === targetCanon
        )
      : perf.subjectMetrics;

    await Promise.all(
      toSync.map(async (m) => {
        await prisma.subjectMastery
          .upsert({
            where: { userId_subject: { userId, subject: m.subject } },
            create: {
              userId,
              subject: m.subject,
              proficiency: m.proficiency,
              status: m.masteryStatus,
            },
            update: {
              proficiency: m.proficiency,
              status: m.masteryStatus,
            },
          })
          .catch(() => {});

        if (typeof (prisma as any).$runCommandRaw === "function") {
          await (prisma as any)
            .$runCommandRaw({
              update: "SubjectMastery",
              updates: [
                {
                  q: { userId: { $in: buildUserIdValues(userId) }, subject: m.subject },
                  u: {
                    $set: {
                      proficiency: m.proficiency,
                      status: m.masteryStatus,
                      topicCoverage: m.topicCoverage,
                      passingTopics: m.passingTopics,
                      totalTopics: m.totalTopics,
                      updatedAt: new Date(),
                    },
                  },
                },
              ],
            })
            .catch(() => {});
        }
      })
    );
  } catch (err) {
    console.warn("syncSubjectMasteryForUser notice:", err);
  }
}

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  try {
    const subjects = await prisma.subject.findMany({
      select: { id: true, name: true, icon: true },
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
    console.warn("Failed to fetch subjects from DB:", err);
  }

  const defaultCategories = OFFICIAL_DISCIPLINES.map((name, i) => ({
    id: `sub-${i + 1}`,
    name,
    icon: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  }));

  res.status(200).json(new ApiResponse(200, defaultCategories, "Default categories fetched"));
});

export const getLearningModules = asyncHandler(async (req: Request, res: Response) => {
  const { subject } = req.query;

  const modules = await prisma.learningModule.findMany({
    where: {
      isPublished: true,
      ...(subject && {
        subject: {
          name: { equals: String(subject), mode: "insensitive" },
        },
      }),
    },
    include: {
      subject: { select: { id: true, name: true, icon: true } },
    },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  const formatted = modules.map((m) => ({
    id: m.id,
    title: m.title,
    description: m.description || "",
    fileUrls: Array.isArray(m.fileUrls) ? m.fileUrls : [],
    order: m.order || 0,
    isPublished: m.isPublished !== false,
    categoryId: m.subjectId,
    subjectId: m.subjectId,
    subjectName: m.subject?.name || "",
    subject: m.subject,
    createdAt: m.createdAt,
  }));

  res.status(200).json(new ApiResponse(200, formatted, "Learning modules fetched"));
});

export const getCurriculumLessons = getLearningModules;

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
      subject,
    },
  });

  await syncSubjectMasteryForUser(authUser.id, subject);
  notifyAnalyticsUpdated();

  res.status(200).json(new ApiResponse(200, { success: true, record: result }, "Lesson status updated"));
});

export const getSubjectMetrics = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [user, dbSubjects, topicMastery] = await Promise.all([
    prisma.user.findUnique({
      where: { id: authUser.id },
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
        select: {
          id: true,
          name: true,
          weightPercent: true,
          modules: { select: { id: true, isPublished: true } },
        },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => []),
    computeTopicMasteryForStudent(prisma, authUser.id).catch(() => null),
  ]);

  if (!user) throw new ApiError(404, "User not found");

  const perf = computeSubjectMetricsAndScorecard({
    student: user,
    dbSubjects,
    questionCountsBySubject: topicMastery?.questionCountsBySubject,
    topicBreakdownBySubject: topicMastery?.breakdownMap,
  });

  // Keep SubjectMastery synced in background when calculated proficiency diverges
  const existingMastery = user.mastery || [];
  for (const m of perf.subjectMetrics) {
    if (m.totalQuestionsAnswered > 0 || m.completion > 0) {
      const dbM = existingMastery.find(
        (em) => normalizeSubjectDomain(em.subject) === normalizeSubjectDomain(m.subject)
      );
      if (!dbM || dbM.proficiency !== m.proficiency || dbM.status !== m.masteryStatus) {
        prisma.subjectMastery
          .upsert({
            where: { userId_subject: { userId: user.id, subject: m.subject } },
            create: {
              userId: user.id,
              subject: m.subject,
              proficiency: m.proficiency,
              status: m.masteryStatus,
            },
            update: {
              proficiency: m.proficiency,
              status: m.masteryStatus,
            },
          })
          .catch(() => {});
      }
    }
  }

  res.status(200).json(new ApiResponse(200, perf.subjectMetrics, "Subject metrics fetched"));
});

export const getSubjectPerformanceHistory = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [user, dbSubjects] = await Promise.all([
    prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        examResults: { orderBy: { timestamp: "asc" } },
        achievements: { orderBy: { timestamp: "asc" } },
        lessonCompletions: true,
        mastery: true,
        studyPlans: true,
      },
    }),
    prisma.subject
      .findMany({ select: { id: true, name: true, modules: { select: { id: true, isPublished: true } } } })
      .catch(() => []),
  ]);

  if (!user) throw new ApiError(404, "User not found");

  const perf = computeSubjectMetricsAndScorecard({
    student: user,
    dbSubjects,
  });

  res.status(200).json(new ApiResponse(200, perf.accuracyHistory, "Subject performance history fetched"));
});

export const getTopicMastery = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const subject = typeof req.query.subject === "string" ? req.query.subject.trim() : undefined;
  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { id: true, name: true, firstName: true, lastName: true, email: true },
  });
  if (!user) throw new ApiError(404, "User not found");

  const nameInfo = resolveNameAndInitials(user);
  const result = await computeTopicMasteryForStudent(prisma, user.id, {
    subject,
    studentName: nameInfo.name,
  });

  if (subject) {
    const canon = normalizeSubjectDomain(subject);
    const sb =
      result.breakdownMap.get(canon) ||
      result.subjectsBreakdown.find(
        (b) => normalizeSubjectDomain(b.subject) === canon
      );

    const payload = sb
      ? {
          subject: sb.subject,
          totalTopics: sb.totalTopics,
          masteredCount: sb.masteredCount,
          proficientCount: sb.proficientCount,
          needsReviewCount: sb.needsReviewCount,
          unattemptedCount: sb.unattemptedCount,
          totalQuestions: sb.totalQuestions,
          totalAnswered: sb.totalAnswered,
          overallAccuracy: sb.overallAccuracy,
          topics: sb.topics,
        }
      : {
          subject,
          totalTopics: 0,
          masteredCount: 0,
          proficientCount: 0,
          needsReviewCount: 0,
          unattemptedCount: 0,
          totalQuestions: 0,
          totalAnswered: 0,
          overallAccuracy: 0,
          topics: result.allTopics,
        };

    return res.status(200).json(new ApiResponse(200, payload, "Topic mastery fetched"));
  }

  res.status(200).json(new ApiResponse(200, result, "All topic mastery fetched"));
});

export const getStudyPlans = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [prismaPlans, mongoRaw]: any[] = await Promise.all([
    prisma.studyPlan.findMany({ where: { userId: authUser.id } }),
    typeof (prisma as any).$runCommandRaw === "function"
      ? (prisma as any)
          .$runCommandRaw({
            find: "StudyPlan",
            filter: { userId: { $in: buildUserIdValues(authUser.id) } },
            batchSize: 50,
          })
          .catch(() => null)
      : Promise.resolve(null),
  ]);

  const byId = new Map<string, any>();
  for (const p of prismaPlans) {
    byId.set(p.id, {
      ...p,
      targetDate: p.endDate || p.createdAt,
    });
  }
  for (const raw of mongoRaw?.cursor?.firstBatch || []) {
    const id = extractMongoId(raw._id);
    if (!byId.has(id)) {
      const startIso = parseMongoDateValue(raw.startDate)?.toISOString();
      const endIso = parseMongoDateValue(raw.endDate || raw.targetDate)?.toISOString();
      byId.set(id, {
        id,
        userId: authUser.id,
        subject: raw.subject,
        startDate: startIso,
        endDate: endIso,
        targetDate: endIso,
        priority: raw.priority || "MEDIUM",
        goal: raw.goal || "",
        targetQuestions: typeof raw.targetQuestions === "number" ? raw.targetQuestions : 50,
        targetAccuracy: typeof raw.targetAccuracy === "number" ? raw.targetAccuracy : 75,
        notes: raw.notes || "",
        status: raw.status || "IN_PROGRESS",
      });
    }
  }

  res.status(200).json(new ApiResponse(200, Array.from(byId.values()), "Study plans fetched"));
});

export const saveStudyPlan = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const {
    subject,
    startDate,
    endDate,
    targetDate,
    priority = "MEDIUM",
    goal = "",
    targetQuestions = 50,
    targetAccuracy = 75,
    notes = "",
    status = "IN_PROGRESS",
  } = req.body;

  if (!subject) throw new ApiError(400, "subject is required");

  const parsedStart = startDate ? new Date(startDate) : new Date();
  const parsedEnd = endDate || targetDate ? new Date(endDate || targetDate) : null;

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
      startDate: parsedStart,
      endDate: parsedEnd,
      priority,
      goal,
      targetQuestions: Number(targetQuestions) || 50,
      targetAccuracy: Number(targetAccuracy) || 75,
      notes,
      status,
    },
    update: {
      startDate: parsedStart,
      endDate: parsedEnd,
      priority,
      goal,
      targetQuestions: Number(targetQuestions) || 50,
      targetAccuracy: Number(targetAccuracy) || 75,
      notes,
      status,
    },
  });

  notifyAnalyticsUpdated();

  res.status(200).json(
    new ApiResponse(
      200,
      { ...plan, targetDate: plan.endDate },
      "Study plan saved"
    )
  );
});

export const deleteStudyPlan = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { idOrSubject } = req.params;
  const rawParam = Array.isArray(idOrSubject) ? idOrSubject[0] : idOrSubject;
  const decoded = decodeURIComponent(String(rawParam || "")).trim();
  if (!decoded) throw new ApiError(400, "Plan id or subject is required");

  await prisma.studyPlan
    .deleteMany({
      where: {
        userId: authUser.id,
        OR: [{ id: decoded }, { subject: decoded }],
      },
    })
    .catch(() => {});

  if (typeof (prisma as any).$runCommandRaw === "function") {
    await (prisma as any)
      .$runCommandRaw({
        delete: "StudyPlan",
        deletes: [
          {
            q: {
              userId: { $in: buildUserIdValues(authUser.id) },
              subject: decoded,
            },
            limit: 0,
          },
        ],
      })
      .catch(() => {});
  }

  notifyAnalyticsUpdated();
  res.status(200).json(new ApiResponse(200, { success: true }, "Study block deleted"));
});

export const getDeadlineEvent = asyncHandler(async (_req: Request, res: Response) => {
  let eventDoc: any = null;

  if (typeof (prisma as any).$runCommandRaw === "function") {
    const raw: any = await (prisma as any)
      .$runCommandRaw({
        find: "CalendarEvents",
        filter: { category: "Game Deadline" },
        sort: { createdAt: -1 },
        limit: 1,
      })
      .catch(() => null);
    eventDoc = raw?.cursor?.firstBatch?.[0] || null;
  }

  if (!eventDoc) {
    return res.status(200).json(new ApiResponse(200, null, "No game deadline event configured"));
  }

  const endDateVal = parseMongoDateValue(eventDoc.endDate);
  const startDateVal = parseMongoDateValue(eventDoc.startDate);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        id: extractMongoId(eventDoc._id),
        title: eventDoc.title || "Final Review for Game",
        category: eventDoc.category || "Game Deadline",
        endDate: endDateVal ? endDateVal.toISOString() : new Date().toISOString(),
        startDate: startDateVal ? startDateVal.toISOString() : undefined,
        labels: Array.isArray(eventDoc.labels) ? eventDoc.labels : [],
        authorName: eventDoc.authorName || "Super Admin",
        companyName: eventDoc.companyName || "",
        description: eventDoc.description || "",
        status: eventDoc.status || "UPCOMING",
      },
      "Deadline event fetched"
    )
  );
});

export const getStudyNote = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { moduleId } = req.params;
  let notes = "";
  if (typeof (prisma as any).$runCommandRaw === "function") {
    const raw: any = await (prisma as any)
      .$runCommandRaw({
        find: "StudyNote",
        filter: { userId: { $in: buildUserIdValues(authUser.id) }, moduleId },
        limit: 1,
      })
      .catch(() => null);
    notes = raw?.cursor?.firstBatch?.[0]?.notes || "";
  }

  res.status(200).json(new ApiResponse(200, { moduleId, notes }, "Study note fetched"));
});

export const saveStudyNote = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { moduleId } = req.params;
  const { notes = "" } = req.body;

  if (typeof (prisma as any).$runCommandRaw === "function") {
    await (prisma as any).$runCommandRaw({
      update: "StudyNote",
      updates: [
        {
          q: { userId: { $in: buildUserIdValues(authUser.id) }, moduleId },
          u: { $set: { userId: authUser.id, moduleId, notes, updatedAt: new Date() } },
          upsert: true,
        },
      ],
    });
  }

  res.status(200).json(new ApiResponse(200, { success: true, moduleId, notes }, "Study note saved"));
});

export const getDiagnosticPrescription = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const [user, dbSubjects, topicMastery] = await Promise.all([
    prisma.user.findUnique({
      where: { id: authUser.id },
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
        select: {
          id: true,
          name: true,
          modules: { select: { id: true, isPublished: true } },
        },
        orderBy: { createdAt: "asc" },
      })
      .catch(() => []),
    computeTopicMasteryForStudent(prisma, authUser.id).catch(() => null),
  ]);

  if (!user) throw new ApiError(404, "User not found");

  const nameInfo = resolveNameAndInitials(user);
  const perf = computeSubjectMetricsAndScorecard({
    student: user,
    dbSubjects,
    questionCountsBySubject: topicMastery?.questionCountsBySubject,
    topicBreakdownBySubject: topicMastery?.breakdownMap,
  });

  const sorted = [...perf.subjectMetrics].sort((a, b) => b.proficiency - a.proficiency);
  const best = sorted[0] || { subject: "Clinical Chemistry", proficiency: 0, completion: 0, status: "Not Started" };
  const worst = sorted[sorted.length - 1] || { subject: "Histopathology and Medtech Laws", proficiency: 0, completion: 0, status: "Not Started" };

  const totalAttempts = perf.subjectMetrics.reduce((s, m) => s + m.totalQuestionsAnswered, 0);
  const performanceIndex = Math.round(perf.avgProficiency * 0.7 + perf.avgCompletion * 0.3);

  let readinessStatus = "BASELINE_PENDING";
  let readinessLabel = "Getting Started";
  if (totalAttempts === 0 && perf.avgCompletion < 5) {
    readinessStatus = "BASELINE_PENDING";
    readinessLabel = "Getting Started";
  } else if (performanceIndex >= 85) {
    readinessStatus = "TOPNOTCHER_TRACK";
    readinessLabel = "Top Performer";
  } else if (performanceIndex >= 75) {
    readinessStatus = "PASSING_STANDARD";
    readinessLabel = "Exam Ready";
  } else if (performanceIndex >= 60) {
    readinessStatus = "BORDERLINE";
    readinessLabel = "Almost Ready";
  } else {
    readinessStatus = "CRITICAL_FOCUS";
    readinessLabel = "Needs Work";
  }

  const weakTopics = topicMastery?.summary.priorityWeakTopics || [];
  const strongTopics = topicMastery?.summary.masteredAnchorTopics || [];

  const analysis = {
    readinessStatus,
    readinessLabel,
    performanceIndex,
    headline: `Holistic diagnostic baseline active at ${perf.avgProficiency}% readiness (${performanceIndex}% index).`,
    executiveSummary:
      totalAttempts > 0
        ? `${nameInfo.name} demonstrates strongest readiness in ${best.subject} (${best.proficiency}%). Prioritizing drills in ${worst.subject} (${worst.proficiency}%) will yield the highest board passing gain.`
        : `Welcome ${nameInfo.name}. Complete Quest Arena challenges or syllabus lessons to calibrate your personalized diagnostic prescription.`,
    weakestDiscipline: worst.subject,
    strongestDiscipline: best.subject,
    priorityActions: weakTopics.slice(0, 3).map((wt) => ({
      title: `Strengthen ${wt.topic}`,
      subject: wt.subject,
      description: wt.diagnosticNote,
      urgency: wt.accuracy < 50 ? "HIGH" : "MEDIUM",
    })),
    strongAnchors: strongTopics,
  };

  res.status(200).json(
    new ApiResponse(
      200,
      {
        success: true,
        cached: false,
        updatedAt: new Date().toISOString(),
        analysis,
        canRegenerate: true,
        cooldownSeconds: 0,
      },
      "Diagnostic prescription generated"
    )
  );
});

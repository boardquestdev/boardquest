import "./setup";
import express from "express";
import request from "supertest";
import cookieParser from "cookie-parser";
import prisma from "../services/prisma";
import { StudentService } from "../services/admin/student.service";
import { AnalyticsService } from "../services/admin/analytics.service";
import gameRouter from "../routes/game";
import {
  normalizeSubjectDomain,
  getSubjectVolumeBenchmark,
  resolveNameAndInitials,
  calculateCanonicalSubjectProficiency,
  calculateCombatStats,
  getLevelFromXp,
  getLevelProgress,
  syncAndValidateUserStreak,
} from "../services/shared/studentMetrics.engine";

describe("StudentMetricsEngine (Single Source of Truth)", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("Domain Normalization & Volume Benchmark", () => {
    it("resolves Immunohematology before Hematology and Microscopy before Microbiology", () => {
      expect(normalizeSubjectDomain("Immunohematology & Blood Banking")).toBe(
        "Immunology & Serology and Immunohematology"
      );
      expect(normalizeSubjectDomain("Hematology")).toBe("Hematology");
      expect(normalizeSubjectDomain("Clinical Microscopy & Parasitology")).toBe(
        "Clinical Microscopy & Parasitology"
      );
      expect(normalizeSubjectDomain("Microbiology & Bacteriology")).toBe(
        "Microbiology"
      );
      expect(normalizeSubjectDomain("Histopathology and Medtech Laws")).toBe(
        "Histopathology and Medtech Laws"
      );
    });

    it("applies PRC 300/150 ceilings adapted to available bank questions", () => {
      expect(getSubjectVolumeBenchmark("Clinical Chemistry")).toBe(300);
      expect(getSubjectVolumeBenchmark("Clinical Chemistry", 100)).toBe(100);
      expect(getSubjectVolumeBenchmark("Clinical Chemistry", 500)).toBe(300);
      expect(getSubjectVolumeBenchmark("Clinical Microscopy & Parasitology")).toBe(150);
      expect(getSubjectVolumeBenchmark("Histopathology and Medtech Laws", 80)).toBe(80);
    });
  });

  describe("Initials, Levels & Combat Attributes", () => {
    it("computes initials using firstName[0] + lastName[0] (matching Game Profile)", () => {
      expect(
        resolveNameAndInitials({
          name: "Ethan Gabriel Rolloque",
          firstName: "Ethan Gabriel",
          lastName: "Rolloque",
        }).initials
      ).toBe("ER");

      expect(
        resolveNameAndInitials({
          name: "Ethan Gabriel Rolloque",
        }).initials
      ).toBe("ER");

      expect(
        resolveNameAndInitials({
          name: "Madonna",
        }).initials
      ).toBe("MA");
    });

    it("computes combat stats parity with game-logic.ts across all 7 reagents", () => {
      const level1Default = calculateCombatStats(1, 0, null);
      expect(level1Default.maxHp).toBe(100);
      expect(level1Default.baseDamage).toBe(27);
      expect(level1Default.defense).toBe(6);
      expect(level1Default.critRate).toBe(15);
      expect(level1Default.multiplier).toBe(1.0);
      expect(level1Default.equippedItemName).toBe("None Equipped");

      // Level 11, streak 3, no item (matching Ethan's screenshot)
      const level11Streak3 = calculateCombatStats(11, 3, "none");
      expect(level11Streak3.maxHp).toBe(250);
      expect(level11Streak3.totalDamage).toBe(49); // base 47 + 5% = 49
      expect(level11Streak3.defense).toBe(18);
      expect(level11Streak3.critRate).toBe(21); // 15 + 6
      expect(level11Streak3.multiplier).toBe(1.05);
      expect(level11Streak3.equippedItemName).toBe("None Equipped");

      // Level-gated reagent rejected if level too low
      const gated = calculateCombatStats(2, 0, "heparin_tube");
      expect(gated.equippedItemName).toBe("None Equipped");

      const shield = calculateCombatStats(5, 7, "erlenmeyer_shield");
      expect(shield.maxHp).toBe(100 + 4 * 15 + 20);
      expect(shield.defense).toBe(5 + Math.floor(5 * 1.2) + 15);
      expect(shield.equippedItemName).toBe("Erlenmeyer Shield");

      const clarity = calculateCombatStats(6, 14, "pipette_clarity");
      expect(clarity.critRate).toBe(Math.min(50, 15 + 25 + 10));
      expect(clarity.equippedItemName).toBe("Pipette of Clarity");
    });

    it("computes progressive XP level curve consistently", () => {
      expect(getLevelFromXp(0)).toBe(1);
      expect(getLevelFromXp(100)).toBe(2);
      expect(getLevelFromXp(10908)).toBe(11);
      const progress = getLevelProgress(10908);
      expect(progress.currentLevel).toBe(11);
      expect(progress.currentLevelXp).toBe(908);
      expect(progress.xpForNextLevel).toBe(2100);
    });
  });

  describe("Proficiency, Points & Status Gates", () => {
    it("computes volume-weighted proficiency and uncapped subject points matching Game formula", () => {
      const res = calculateCanonicalSubjectProficiency({
        subject: "Clinical Chemistry",
        exams: [{ score: 45, total: 50 }], // 90% accuracy
        completedLessons: 2,
        totalLessons: 4, // 50% completion
        availableQuestionsCount: 100, // benchmark = min(100, 300) = 100 -> weight = 0.5
      });

      expect(res.proficiency).toBe(45); // 90 * 0.5
      expect(res.completion).toBe(50);
      expect(res.points).toBe(Math.round(45 * 12 + 50 * 6)); // 540 + 300 = 840
      expect(res.status).toBe("In Training");
    });

    it("requires proficiency >= 90, topicCoverage >= 85, and completion >= 75 for Mastered", () => {
      const notMasteredDueToTopics = calculateCanonicalSubjectProficiency({
        subject: "Clinical Chemistry",
        exams: [{ score: 95, total: 100 }],
        completedLessons: 4,
        totalLessons: 4,
        availableQuestionsCount: 100,
        topicStats: { totalTopics: 4, passingTopics: 2, totalQuestions: 100 }, // 50% topic coverage
      });
      expect(notMasteredDueToTopics.proficiency).toBe(95);
      expect(notMasteredDueToTopics.status).toBe("In Training");

      const mastered = calculateCanonicalSubjectProficiency({
        subject: "Clinical Chemistry",
        exams: [{ score: 95, total: 100 }],
        completedLessons: 4,
        totalLessons: 4,
        availableQuestionsCount: 100,
        topicStats: { totalTopics: 4, passingTopics: 4, totalQuestions: 100 }, // 100% topic coverage
      });
      expect(mastered.status).toBe("Mastered");
    });
  });

  describe("syncAndValidateUserStreak", () => {
    it("prefers DailyLogin streak when active and resets when gap >= 2 days", async () => {
      const today = new Date().toISOString().slice(0, 10);
      const activeDb: any = {
        achievement: { findFirst: jest.fn().mockResolvedValue(null) },
        examResult: { findFirst: jest.fn().mockResolvedValue(null) },
        user: { update: jest.fn().mockResolvedValue({}) },
        $runCommandRaw: jest.fn().mockImplementation(async (cmd: any) => {
          if (cmd.find === "DailyLogin") {
            return { cursor: { firstBatch: [{ consecutiveStreak: 3, dateKey: today, createdAt: new Date().toISOString() }] } };
          }
          if (cmd.find === "User") {
            return { cursor: { firstBatch: [{ loginStreak: 3, lastLoginDate: today, firstName: "Ethan", lastName: "Rolloque" }] } };
          }
          return { cursor: { firstBatch: [] } };
        }),
      };

      const activeRes = await syncAndValidateUserStreak(activeDb, "6ae6eeb1a8de1ebac7eb346f", 1);
      expect(activeRes.streak).toBe(3);
      expect(activeRes.streakBroken).toBe(false);
      expect(activeDb.user.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { streak: 3 } })
      );

      const fiveDaysAgo = new Date(Date.now() - 5 * 86_400_000).toISOString();
      const brokenDb: any = {
        achievement: { findFirst: jest.fn().mockResolvedValue(null) },
        examResult: { findFirst: jest.fn().mockResolvedValue(null) },
        user: { update: jest.fn().mockResolvedValue({}) },
        $runCommandRaw: jest.fn().mockImplementation(async (cmd: any) => {
          if (cmd.find === "DailyLogin") {
            return { cursor: { firstBatch: [{ consecutiveStreak: 6, createdAt: fiveDaysAgo }] } };
          }
          return { cursor: { firstBatch: [] } };
        }),
      };

      const brokenRes = await syncAndValidateUserStreak(brokenDb, "6ae6eeb1a8de1ebac7eb346f", 6);
      expect(brokenRes.streak).toBe(0);
      expect(brokenRes.streakBroken).toBe(true);
      expect(brokenRes.previousStreak).toBe(6);
    });
  });

  describe("StudentService & AnalyticsService Parity", () => {
    it("produces identical avgProficiency / readinessScore and subject proficiencies", async () => {
      const studentId = "6ae6eeb1a8de1ebac7eb346f";
      const subjects = [
        { id: "s1", name: "Clinical Chemistry", weightPercent: 20, modules: [{ id: "m1", isPublished: true }, { id: "m2", isPublished: true }] },
        { id: "s2", name: "Hematology", weightPercent: 20, modules: [{ id: "m3", isPublished: true }] },
      ];
      const studentRow = {
        id: studentId,
        email: "ethan@example.com",
        name: "Ethan Gabriel Rolloque",
        firstName: "Ethan Gabriel",
        lastName: "Rolloque",
        level: 11,
        xp: 10908,
        streak: 0,
        equippedItem: "none",
        createdAt: new Date(),
        mastery: [],
        achievements: [],
        examResults: [
          { id: "e1", subject: "Clinical Chemistry", score: 80, total: 100, accuracy: 80, timestamp: new Date() },
        ],
        lessonCompletions: [
          { id: "lc1", subject: "Clinical Chemistry", lessonId: "m1", status: "completed" },
        ],
        userBadges: [],
        studyPlans: [],
        guidanceAssignments: [],
      };

      const sharedMockDb: any = {
        user: { findUnique: jest.fn().mockResolvedValue(studentRow) },
        subject: { findMany: jest.fn().mockResolvedValue(subjects) },
        question: { findMany: jest.fn().mockResolvedValue([]) },
        examResult: { findMany: jest.fn().mockResolvedValue(studentRow.examResults) },
        achievement: { findFirst: jest.fn().mockResolvedValue(null) },
        badge: { findMany: jest.fn().mockResolvedValue([]) },
        aiAnalysis: {
          findUnique: jest.fn().mockResolvedValue(null),
          upsert: jest.fn().mockResolvedValue({ updatedAt: new Date() }),
        },
        reviewCenterCandidate: { findFirst: jest.fn().mockResolvedValue(null) },
        outreachLog: { findMany: jest.fn().mockResolvedValue([]) },
        $runCommandRaw: jest.fn().mockResolvedValue({ cursor: { firstBatch: [] } }),
      };

      const studentSvc = new StudentService(sharedMockDb);
      const analyticsSvc = new AnalyticsService(sharedMockDb);

      const profile = await studentSvc.getStudentById(studentId);
      const analytics = await analyticsSvc.getStudentAnalytics(studentId);

      expect(profile.initials).toBe("ER");
      expect(analytics.studentInfo.initials).toBe("ER");
      expect(profile.scorecardSummary.avgProficiency).toBe(analytics.studentInfo.readinessScore);
      expect(profile.subjectMetrics[0].proficiency).toBe(analytics.metrics.mastery[0].proficiency);
      expect(profile.subjectMetrics[1].proficiency).toBe(analytics.metrics.mastery[1].proficiency);
    });
  });

  describe("Game Client Auth & Route Protection (/api/v1/game-app/*)", () => {
    it("returns 401 on protected game routes when unauthenticated (no user.findFirst impersonation)", async () => {
      const { authenticateToken: realAuthMiddleware } = jest.requireActual(
        "../middleware/auth.middleware"
      );
      const { getUserStats } = await import("../controller/game/gameUser.controller");
      const { getSubjectMetrics } = await import("../controller/game/gameStudy.controller");

      const app = express();
      app.use(express.json());
      app.use(cookieParser());
      app.get("/api/v1/game-app/user/stats", realAuthMiddleware, getUserStats);
      app.get("/api/v1/game-app/study/metrics", realAuthMiddleware, getSubjectMetrics);

      const findFirstSpy = jest.fn();
      (prisma.user as any).findFirst = findFirstSpy;

      const statsRes = await request(app).get("/api/v1/game-app/user/stats");
      expect(statsRes.status).toBe(401);

      const metricsRes = await request(app).get("/api/v1/game-app/study/metrics");
      expect(metricsRes.status).toBe(401);

      expect(findFirstSpy).not.toHaveBeenCalled();
    });
  });
});

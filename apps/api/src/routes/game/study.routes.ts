import { Router } from "express";
import {
  getCategories,
  getLearningModules,
  getCurriculumLessons,
  getUserLessonCompletions,
  updateLessonStatus,
  getSubjectMetrics,
  getSubjectPerformanceHistory,
  getTopicMastery,
  getStudyPlans,
  saveStudyPlan,
  deleteStudyPlan,
  getDeadlineEvent,
  getStudyNote,
  saveStudyNote,
  getDiagnosticPrescription,
} from "../../controller/game/gameStudy.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/categories", getCategories);
router.get("/modules", getLearningModules);
router.get("/lessons", getCurriculumLessons);
router.get("/completions", authenticateToken, getUserLessonCompletions);
router.post("/lesson-status", authenticateToken, updateLessonStatus);
router.get("/metrics", authenticateToken, getSubjectMetrics);
router.get("/history", authenticateToken, getSubjectPerformanceHistory);
router.get("/topic-mastery", authenticateToken, getTopicMastery);
router.get("/plans", authenticateToken, getStudyPlans);
router.post("/plans", authenticateToken, saveStudyPlan);
router.delete("/plans/:idOrSubject", authenticateToken, deleteStudyPlan);
router.get("/deadline-event", getDeadlineEvent);
router.get("/notes/:moduleId", authenticateToken, getStudyNote);
router.put("/notes/:moduleId", authenticateToken, saveStudyNote);
router.get("/diagnostic", authenticateToken, getDiagnosticPrescription);

export default router;

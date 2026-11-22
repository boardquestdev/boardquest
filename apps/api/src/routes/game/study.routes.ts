import { Router } from "express";
import {
  getCategories,
  getCurriculumLessons,
  getUserLessonCompletions,
  updateLessonStatus,
  getSubjectMetrics,
  getStudyPlans,
  saveStudyPlan,
} from "../../controller/game/gameStudy.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/categories", getCategories);
router.get("/lessons", getCurriculumLessons);
router.get("/completions", authenticateToken, getUserLessonCompletions);
router.post("/lesson-status", authenticateToken, updateLessonStatus);
router.get("/metrics", authenticateToken, getSubjectMetrics);
router.get("/plans", authenticateToken, getStudyPlans);
router.post("/plans", authenticateToken, saveStudyPlan);

export default router;

import { Router } from "express";
import {
  getSubjectTopics,
  getQuestQuestions,
  completeQuest,
  recordPartialAnswers,
  saveNodeClear,
  getNodeClears,
  logIntegrityIncident,
} from "../../controller/game/gameArena.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/topics", getSubjectTopics);
router.get("/questions", getQuestQuestions);
router.get("/node-clears", authenticateToken, getNodeClears);
router.post("/node-clear", authenticateToken, saveNodeClear);
router.post("/partial-answers", authenticateToken, recordPartialAnswers);
router.post("/complete", authenticateToken, completeQuest);
router.post("/integrity-incident", authenticateToken, logIntegrityIncident);

export default router;

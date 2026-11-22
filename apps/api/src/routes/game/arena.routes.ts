import { Router } from "express";
import {
  getQuestQuestions,
  completeQuest,
  saveNodeClear,
  getNodeClears,
} from "../../controller/game/gameArena.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/questions", getQuestQuestions);
router.get("/node-clears", authenticateToken, getNodeClears);
router.post("/node-clear", authenticateToken, saveNodeClear);
router.post("/complete", authenticateToken, completeQuest);

export default router;

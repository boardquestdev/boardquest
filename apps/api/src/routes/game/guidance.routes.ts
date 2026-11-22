import { Router } from "express";
import {
  getStudentGuidanceAssignments,
  acknowledgeGuidance,
} from "../../controller/game/gameGuidance.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/assignments", authenticateToken, getStudentGuidanceAssignments);
router.post("/acknowledge", authenticateToken, acknowledgeGuidance);

export default router;

import { Router } from "express";
import {
  sendVerificationCode,
  register,
  login,
  logout,
  getMe,
} from "../../controller/game/gameAuth.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.post("/send-code", sendVerificationCode);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticateToken, getMe);

export default router;

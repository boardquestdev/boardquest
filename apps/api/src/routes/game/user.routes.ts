import { Router } from "express";
import {
  getUserStats,
  getUserBadges,
  getAllMasterBadges,
  getLeaderboard,
  updateUserProfile,
  getRankTiers,
  getDailyLoginStatus,
  recordDailyLogin,
} from "../../controller/game/gameUser.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/stats", authenticateToken, getUserStats);
router.get("/profile", authenticateToken, getUserStats);
router.put("/profile", authenticateToken, updateUserProfile);
router.get("/badges/user", authenticateToken, getUserBadges);
router.get("/badges/master", getAllMasterBadges);
router.get("/leaderboard", getLeaderboard);
router.get("/rank-tiers", getRankTiers);
router.get("/daily-login", authenticateToken, getDailyLoginStatus);
router.post("/daily-login/record", authenticateToken, recordDailyLogin);

export default router;

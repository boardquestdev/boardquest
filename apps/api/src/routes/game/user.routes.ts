import { Router } from "express";
import {
  getUserStats,
  getUserBadges,
  getAllMasterBadges,
  getLeaderboard,
  updateUserProfile,
  getUserSettings,
  saveUserSettings,
  saveArenaOnboarding,
  saveUserInventory,
  purchaseReagent,
  changePassword,
  deleteAccount,
  exportStudyData,
  getRankTiers,
  getDailyLoginStatus,
  recordDailyLogin,
  claimDailyLoginReward,
  getDailyMissions,
  getActiveSessions,
  trackActiveSession,
  terminateSession,
} from "../../controller/game/gameUser.controller";
import { authenticateToken } from "../../middleware/auth.middleware";

const router = Router();

router.get("/stats", authenticateToken, getUserStats);
router.get("/profile", authenticateToken, getUserStats);
router.put("/profile", authenticateToken, updateUserProfile);
router.get("/settings", authenticateToken, getUserSettings);
router.put("/settings", authenticateToken, saveUserSettings);
router.post("/arena-onboarding", authenticateToken, saveArenaOnboarding);
router.put("/inventory", authenticateToken, saveUserInventory);
router.post("/reagents/purchase", authenticateToken, purchaseReagent);
router.post("/change-password", authenticateToken, changePassword);
router.delete("/account", authenticateToken, deleteAccount);
router.get("/export", authenticateToken, exportStudyData);
router.get("/badges/user", authenticateToken, getUserBadges);
router.get("/badges/master", getAllMasterBadges);
router.get("/leaderboard", getLeaderboard);
router.get("/rank-tiers", getRankTiers);
router.get("/daily-login", authenticateToken, getDailyLoginStatus);
router.post("/daily-login/record", authenticateToken, recordDailyLogin);
router.post("/daily-login/claim", authenticateToken, claimDailyLoginReward);
router.get("/missions", authenticateToken, getDailyMissions);
router.get("/sessions", authenticateToken, getActiveSessions);
router.post("/sessions/track", authenticateToken, trackActiveSession);
router.delete("/sessions/:sessionId", authenticateToken, terminateSession);

export default router;

import { Router } from "express";
import {
  authenticateToken,
  requireRoles,
} from "../../middleware/auth.middleware";
import {
  getUsers,
  getUserById,
  createUser,
  toggleUserStatus,
  updateUserRole,
  updateUserCategories,
  bulkCreateUsers,
  getActiveDean,
  updateUser,
} from "../../controller/admin/user.controller";

const router = Router();

// Only SUPERADMIN, DEAN, and TEAMLEAD can list and create administrative accounts
router.get(
  "/active-dean",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  getActiveDean,
);

router.get(
  "/",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  getUsers,
);
router.get(
  "/:id",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  getUserById,
);
router.post(
  "/",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  createUser,
);

router.post(
  "/bulk",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN"]),
  bulkCreateUsers,
);

router.patch(
  "/:id/status",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  toggleUserStatus,
);
router.patch(
  "/:id/role",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN"]),
  updateUserRole,
);
router.patch(
  "/:id/categories",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN"]),
  updateUserCategories,
);
router.patch(
  "/:id/subjects",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN"]),
  updateUserCategories,
);
router.patch(
  "/:id",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  updateUser,
);
router.put(
  "/:id",
  authenticateToken,
  requireRoles(["SUPERADMIN", "DEAN", "TEAMLEAD"]),
  updateUser,
);

export default router;

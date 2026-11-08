import { Router } from "express";
import { authenticateReviewCenterToken } from "../../middleware/reviewCenterAuth.middleware";
import {
  getReviewCenterSubjects,
  createReviewCenterSubject,
  updateReviewCenterSubject,
  deleteReviewCenterSubject,
} from "../../controller/review-center/subject.controller";

const router = Router();

router.get("/", authenticateReviewCenterToken, getReviewCenterSubjects);
router.post("/", authenticateReviewCenterToken, createReviewCenterSubject);
router.put("/:id", authenticateReviewCenterToken, updateReviewCenterSubject);
router.delete("/:id", authenticateReviewCenterToken, deleteReviewCenterSubject);

export default router;


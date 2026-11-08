import { Response } from "express";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";
import { ReviewCenterSubjectService } from "../../services/review-center/subject.service";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiResponse } from "../../utils/apiResponse";
import { ApiError } from "../../utils/apiError";

export const getReviewCenterSubjects = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user as any;
    const companyName = user?.companyName;
    const reviewCenterId = user?.reviewCenterId;

    const subjects = await ReviewCenterSubjectService.getSubjects(
      companyName,
      reviewCenterId
    );

    res.status(200).json(
      new ApiResponse(200, { subjects }, "Subjects fetched successfully.")
    );
  }
);

export const createReviewCenterSubject = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user as any;
    const companyName = user?.companyName;
    const reviewCenterId = user?.reviewCenterId;

    if (!companyName) {
      throw new ApiError(400, "Review center context is missing.");
    }

    const { name, code, description, weightPercent, themeColor } = req.body;

    const subject = await ReviewCenterSubjectService.createSubject(
      companyName,
      reviewCenterId,
      {
        name,
        code,
        description,
        weightPercent,
        themeColor,
      }
    );

    res.status(201).json(
      new ApiResponse(201, { subject }, "Custom subject created successfully.")
    );
  }
);

export const updateReviewCenterSubject = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user as any;
    const companyName = user?.companyName;
    const reviewCenterId = user?.reviewCenterId;
    const subjectId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!companyName) {
      throw new ApiError(400, "Review center context is missing.");
    }

    const { name, code, description, weightPercent, themeColor } = req.body;

    const subject = await ReviewCenterSubjectService.updateSubject(
      companyName,
      reviewCenterId,
      subjectId,
      {
        name,
        code,
        description,
        weightPercent,
        themeColor,
      }
    );

    res.status(200).json(
      new ApiResponse(200, { subject }, "Subject updated successfully.")
    );
  }
);

export const deleteReviewCenterSubject = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user as any;
    const companyName = user?.companyName;
    const reviewCenterId = user?.reviewCenterId;
    const subjectId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!companyName) {
      throw new ApiError(400, "Review center context is missing.");
    }

    const result = await ReviewCenterSubjectService.deleteSubject(
      companyName,
      reviewCenterId,
      subjectId
    );

    res.status(200).json(
      new ApiResponse(200, result, "Subject deleted successfully.")
    );
  }
);

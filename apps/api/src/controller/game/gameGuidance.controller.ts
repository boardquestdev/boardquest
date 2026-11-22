import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";

export const getStudentGuidanceAssignments = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const assignments = await prisma.guidanceAssignment.findMany({
    where: { studentId: authUser.id },
    include: {
      advisor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  res.status(200).json(new ApiResponse(200, assignments, "Guidance assignments retrieved"));
});

export const acknowledgeGuidance = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { guidanceId } = req.body;
  if (!guidanceId) throw new ApiError(400, "guidanceId is required");

  const updated = await prisma.guidanceAssignment.update({
    where: { id: guidanceId },
    data: {
      status: "RESOLVED",
    },
  });

  res.status(200).json(new ApiResponse(200, updated, "Guidance acknowledged"));
});

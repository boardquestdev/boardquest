import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";
import { fetchAdminUserMap } from "../../services/admin/guidance.service";

export const getStudentGuidanceAssignments = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const assignments = await prisma.guidanceAssignment.findMany({
    where: { studentId: authUser.id },
    orderBy: { createdAt: "desc" },
  });

  const advisorMap = await fetchAdminUserMap(assignments.map((a) => a.advisorId));
  const hydratedAssignments = assignments.map((a) => ({
    ...a,
    advisor: a.advisorId ? advisorMap.get(a.advisorId) ?? null : null,
  }));

  res.status(200).json(new ApiResponse(200, hydratedAssignments, "Guidance assignments retrieved"));
});

export const acknowledgeGuidance = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) throw new ApiError(401, "Unauthorized");

  const { guidanceId } = req.body;
  if (!guidanceId) throw new ApiError(400, "guidanceId is required");

  const existing = await prisma.guidanceAssignment.findUnique({
    where: { id: guidanceId },
    select: { id: true, studentId: true },
  });

  if (!existing) {
    throw new ApiError(404, "Guidance assignment not found");
  }

  if (existing.studentId !== authUser.id) {
    throw new ApiError(403, "You are not authorized to acknowledge this guidance assignment");
  }

  const updated = await prisma.guidanceAssignment.update({
    where: { id: guidanceId },
    data: {
      status: "RESOLVED",
    },
  });

  res.status(200).json(new ApiResponse(200, updated, "Guidance acknowledged"));
});

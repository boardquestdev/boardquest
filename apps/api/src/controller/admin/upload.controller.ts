import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { uploadImage } from "../../services/cloud.service";
import { ApiResponse } from "../../utils/apiResponse";
import { ApiError } from "../../utils/apiError";

export const uploadBadgeImage = asyncHandler(async (req: Request, res: Response) => {
  const { image, fileName, folder = "badge_icon_image" } = req.body;

  if (!image) {
    throw new ApiError(400, "Image payload is required (base64 string or image URI)");
  }

  // Whitelist folder destinations
  const safeFolder = ["badge_icon_image", "badges", "general"].includes(folder)
    ? folder
    : "badge_icon_image";

  // Generate clean public_id from fileName or timestamp
  const sanitizedFileName = fileName
    ? `badge_${String(fileName).replace(/[^a-zA-Z0-9_-]/g, "_").toLowerCase()}_${Date.now()}`
    : `badge_${Date.now()}`;

  const result = await uploadImage(image, sanitizedFileName, safeFolder);

    return new ApiResponse(
    200,
    {
      imageUrl: result.secure_url || result.url,
      publicId: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
    },
    "Badge image uploaded to Supabase Cloud Storage successfully"
  ).send(res);
});

export const uploadModuleFile = asyncHandler(async (req: Request, res: Response) => {
  const { file, image, fileName, folder = "learning_modules" } = req.body;
  const payload = file || image;

  if (!payload) {
    throw new ApiError(400, "File payload is required (base64 data URL string)");
  }

  // Whitelist folder destinations
  const safeFolder = ["learning_modules", "modules", "documents", "general"].includes(folder)
    ? folder
    : "learning_modules";

  // Generate clean public_id from fileName or timestamp
  const cleanBase = fileName
    ? String(fileName).replace(/\.pdf$/i, "").replace(/[^a-zA-Z0-9_-]/g, "_").toLowerCase()
    : "module";
  const sanitizedFileName = `doc_${cleanBase}_${Date.now()}`;

  const result = await uploadImage(payload, sanitizedFileName, safeFolder);

  return new ApiResponse(
    200,
    {
      fileUrl: result.secure_url || result.url,
      imageUrl: result.secure_url || result.url,
      publicId: result.public_id,
      format: result.format,
      bytes: result.bytes,
      originalName: fileName || "module.pdf",
    },
    "Module material uploaded to Cloud Storage successfully"
  ).send(res);
});

export const uploadProfilePicture = asyncHandler(async (req: Request, res: Response) => {
  const { image, fileName } = req.body;

  if (!image) {
    throw new ApiError(400, "Image payload is required (base64 string or image URI)");
  }

  const userId = (req as any).user?.id || Date.now();
  const sanitizedFileName = `avatar_${userId}_${Date.now()}`;

  const result = await uploadImage(image, sanitizedFileName, "profile_pictures");

  return new ApiResponse(
    200,
    {
      imageUrl: result.secure_url || result.url,
      publicId: result.public_id,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
    },
    "Profile picture uploaded successfully"
  ).send(res);
});


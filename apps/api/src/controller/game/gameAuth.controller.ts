import { Request, Response } from "express";
import prisma from "../../services/prisma";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ApiResponse } from "../../utils/apiResponse";
import { signJWT } from "../../utils/jwt.utils";
import bcrypt from "bcryptjs";

const SUBJECT_AREAS = [
  "Clinical Chemistry",
  "Microbiology",
  "Hematology",
  "Immunology & Serology",
  "Clinical Microscopy",
  "Histopathology & MT Laws",
];

export const sendVerificationCode = asyncHandler(async (req: Request, res: Response) => {
  const { email, name } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new ApiError(400, "Please provide a valid email address.");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new ApiError(400, "An account with this email already exists. Please log in.");
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.emailVerification.upsert({
    where: { email: normalizedEmail },
    create: {
      email: normalizedEmail,
      code,
      expiresAt,
    },
    update: {
      code,
      expiresAt,
    },
  });

  // Attempt to send email via Resend if API key is present
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || "BoardQuest <onboarding@resend.dev>",
          to: [normalizedEmail],
          subject: "Your BoardQuest Verification Code",
          html: `<p>Hello ${name || 'Aspirant'},</p><p>Your BoardQuest verification code is: <strong>${code}</strong></p><p>This code expires in 10 minutes.</p>`,
        }),
      });
    } catch (mailErr) {
      console.warn("Notice: Failed to dispatch email via Resend:", mailErr);
    }
  }

  res.status(200).json(
    new ApiResponse(200, { email: normalizedEmail, devCode: process.env.NODE_ENV !== "production" ? code : undefined }, "Verification code sent")
  );
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name, code, firstName, lastName } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!normalizedEmail || !password || !code) {
    throw new ApiError(400, "Email, password, and verification code are required.");
  }

  const verificationRecord = await prisma.emailVerification.findUnique({
    where: { email: normalizedEmail },
  });

  if (!verificationRecord) {
    throw new ApiError(400, "No verification request found for this email.");
  }

  if (new Date() > new Date(verificationRecord.expiresAt)) {
    throw new ApiError(400, "Verification code has expired.");
  }

  if (verificationRecord.code !== code) {
    throw new ApiError(400, "Invalid verification code.");
  }

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    throw new ApiError(400, "User already registered.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const displayName = name || `${firstName || ""} ${lastName || ""}`.trim() || normalizedEmail.split("@")[0];

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      password: hashedPassword,
      name: displayName,
      firstName: firstName || null,
      lastName: lastName || null,
      level: 1,
      xp: 0,
      streak: 1,
      verified: true,
    },
  });

  // Initialize mastery records for subject areas
  try {
    await prisma.subjectMastery.createMany({
      data: SUBJECT_AREAS.map((subject) => ({
        userId: user.id,
        subject,
        masteryLevel: 0,
        questionsAttempted: 0,
        questionsCorrect: 0,
      })),
    });
  } catch (mErr) {
    console.warn("Notice initializing mastery:", mErr);
  }

  // Delete verification code
  await prisma.emailVerification.deleteMany({ where: { email: normalizedEmail } }).catch(() => {});

  const token = signJWT({ id: user.id, email: user.email, role: "STUDENT" }, "30d");

  res.cookie("game_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.cookie("user_id", user.id, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json(
    new ApiResponse(201, { user, token }, "Account created successfully")
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const normalizedEmail = (email || "").trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new ApiError(400, "Email and password are required.");
  }

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = signJWT({ id: user.id, email: user.email, role: "STUDENT" }, "30d");

  res.cookie("game_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  res.cookie("user_id", user.id, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  const { password: _, ...userSafe } = user;

  res.status(200).json(
    new ApiResponse(200, { user: userSafe, token }, "Login successful")
  );
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("game_token", { path: "/" });
  res.clearCookie("user_id", { path: "/" });
  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user;
  if (!authUser?.id) {
    throw new ApiError(401, "Not authenticated");
  }

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: {
      id: true,
      email: true,
      name: true,
      firstName: true,
      lastName: true,
      level: true,
      xp: true,
      streak: true,
      inventory: true,
      equippedItem: true,
      location: true,
      avatarUrl: true,
      verified: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json(new ApiResponse(200, user, "User profile fetched"));
});

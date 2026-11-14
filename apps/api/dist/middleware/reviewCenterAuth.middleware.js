import prisma from "../services/prisma";
import { verifyJWT } from "../utils/jwt.utils";
export const authenticateReviewCenterToken = async (req, res, next) => {
    try {
        // 1. Explicit Authorization header takes highest priority
        let token;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.slice(7).trim();
        }
        // 2. Cookie fallback
        if (!token) {
            token =
                req.cookies?.rc_accessToken ||
                    req.cookies?.accessToken ||
                    req.cookies?.token;
        }
        if (!token) {
            res.status(401).json({
                message: "Review Center authentication token is required",
                error: "UNAUTHORIZED",
            });
            return;
        }
        const { payload, expired } = verifyJWT(token);
        if (expired || !payload) {
            res.status(401).json({
                message: "Invalid or expired Review Center token",
                error: "INVALID_TOKEN",
            });
            return;
        }
        const decoded = payload;
        const repUser = await prisma.reviewCenterRepresentativeUser.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                email: true,
                name: true,
                companyName: true,
                reviewCenterId: true,
                accountStatus: true,
                isActive: true,
            },
        });
        if (!repUser) {
            res.status(401).json({
                message: "User not found",
                error: "USER_NOT_FOUND",
            });
            return;
        }
        if (repUser.accountStatus === "DEACTIVATED") {
            res.status(403).json({
                message: "Your account has been deactivated. Please contact your administrator for assistance.",
                error: "ACCOUNT_DEACTIVATED",
            });
            return;
        }
        // Update lastActiveAt asynchronously
        prisma.reviewCenterRepresentativeUser
            .update({
            where: { id: repUser.id },
            data: {
                lastActiveAt: new Date(),
            },
        })
            .catch((err) => console.error("Error updating rep active status:", err));
        req.user = {
            ...repUser,
            role: "REVIEW_CENTER_REPRESENTATIVE",
        };
        next();
    }
    catch (error) {
        console.error("Review Center auth error:", error);
        res.status(403).json({
            message: "Invalid or expired token",
            error: "INVALID_TOKEN",
        });
    }
};

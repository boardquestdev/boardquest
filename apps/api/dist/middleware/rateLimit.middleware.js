import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import redisClient from "../config/redis";
export function createStore(prefix) {
    if (!redisClient || process.env.NODE_ENV === "test" || redisClient.status !== "ready")
        return undefined;
    return new RedisStore({
        prefix,
        sendCommand: (command, ...args) => redisClient.call(command, ...args),
    });
}
/**
 * Global rate limiter to protect general API endpoints.
 * Limits each IP address to 1000 requests per 15 minutes.
 * Skips sensitive authentication routes so auth is governed by authLimiter.
 */
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // limit each IP to 1000 requests per windowMs
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    store: createStore("rl:api:"),
    validate: { trustProxy: false, xForwardedForHeader: false },
    skip: (req) => {
        // ALWAYS skip rate limiting in development/test or for localhost requests
        if (process.env.NODE_ENV === "test" ||
            process.env.NODE_ENV !== "production" ||
            req.ip === "127.0.0.1" ||
            req.ip === "::1" ||
            req.ip === "::ffff:127.0.0.1" ||
            req.hostname === "localhost") {
            return true;
        }
        const path = req.path || req.originalUrl || "";
        // Skip SSE stream, CORS preflights, health/ping, and auth routes
        return (req.method === "OPTIONS" ||
            path.includes("/health") ||
            path.includes("/ping") ||
            path.includes("/notifications/stream") ||
            path.includes("/auth/login") ||
            path.includes("/auth/refresh") ||
            path.includes("/auth/logout") ||
            path.includes("/auth/forgot-password") ||
            path.includes("/auth/reset-password") ||
            path.includes("/auth/verify-reset-token"));
    },
    message: {
        success: false,
        message: "Too many requests from this IP, please try again after 15 minutes.",
        error: "TOO_MANY_REQUESTS",
    },
});
/**
 * Strict rate limiter for sensitive authentication routes (e.g., login, signup).
 * Limits each IP address to 100 attempts per 15 minutes in production (200 in dev).
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === "production" ? 100 : 200,
    standardHeaders: true,
    legacyHeaders: false,
    store: createStore("rl:auth:"),
    validate: { trustProxy: false, xForwardedForHeader: false },
    skip: (req) => process.env.NODE_ENV === "test" ||
        process.env.NODE_ENV !== "production" ||
        req.ip === "127.0.0.1" ||
        req.ip === "::1" ||
        req.ip === "::ffff:127.0.0.1" ||
        req.hostname === "localhost",
    message: {
        success: false,
        message: "Too many authentication attempts from this IP. Please try again after 15 minutes.",
        error: "TOO_MANY_REQUESTS",
    },
});
/**
 * High-Security Password Reset & OTP Limiter
 * requests per hour per IP (for /forgot-password)
 */
export const passwordResetLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    store: createStore("rl:pwd:"),
    validate: { trustProxy: false, xForwardedForHeader: false },
    skip: (req) => process.env.NODE_ENV === "test" ||
        process.env.NODE_ENV !== "production" ||
        req.ip === "127.0.0.1" ||
        req.ip === "::1" ||
        req.ip === "::ffff:127.0.0.1" ||
        req.hostname === "localhost",
    message: {
        success: false,
        message: "Too many password reset requests. Please try again after 1 hour.",
        error: "TOO_MANY_REQUESTS",
    },
});

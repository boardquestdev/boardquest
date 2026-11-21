import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import apiRoutes, { v1Router } from "./routes/index";
import { apiLimiter } from "./middleware/rateLimit.middleware";
import { ensureSuperAdminExists } from "./services/admin/bootstrap.service";
import { startQueue, stopQueue } from "./services/queue.service";
// Initialize express application
const app = express();
// Security hardening: hide server framework header
app.disable("x-powered-by");
// Trust reverse proxy (Render, Cloudflare, Heroku, etc.)
// Enable full reverse proxy trusting for multi-hop architectures (Cloudflare -> Render -> Node)
app.set("trust proxy", true);
// Standard HTTP Security Headers
app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("X-XSS-Protection", "0");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (process.env.NODE_ENV === "production") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
});
const isOriginAllowed = (origin) => {
    if (!origin)
        return true;
    // Normalized origin without trailing slash
    const normOrigin = origin.trim().replace(/\/+$/, "");
    // Always allow boardquest.online apex and all subdomains (e.g. www, rc, www.rc, api-v1, admin)
    if (/^https?:\/\/([a-zA-Z0-9_-]+\.)*boardquest\.online(:\d+)?$/.test(normOrigin)) {
        return true;
    }
    // Allow authorized preview deployment domains
    if (/^https:\/\/([a-zA-Z0-9_-]+-)*boardquest[a-zA-Z0-9_-]*\.vercel\.app$/.test(normOrigin) ||
        /^https:\/\/([a-zA-Z0-9_-]+-)*boardquest[a-zA-Z0-9_-]*\.onrender\.com$/.test(normOrigin)) {
        return true;
    }
    // Allow localhost during development/testing
    if (process.env.NODE_ENV !== "production" && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normOrigin)) {
        return true;
    }
    // Check dynamically configured URLs from env (stripping any trailing slashes)
    const dynamicAllowed = [
        process.env.CLIENT_URL,
        process.env.ADMIN_URL,
        process.env.REVIEW_CENTER_URL,
        process.env.FRONTEND_URL,
    ]
        .filter(Boolean)
        .map((url) => String(url).trim().replace(/\/+$/, ""));
    if (dynamicAllowed.includes(normOrigin)) {
        return true;
    }
    return false;
};
const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, server-to-server, health probes)
        if (!origin || isOriginAllowed(origin)) {
            callback(null, true);
        }
        else {
            callback(null, false);
        }
    },
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
};
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));
app.use(cookieParser());
// Instant Health / Keepalive / Pre-warm ping route (unlimited, no DB query, responds in <5ms)
app.get(["/health", "/api/v1/health", "/ping", "/api/v1/ping"], (_req, res) => {
    res.status(200).json({ status: "ok", uptime: process.uptime(), timestamp: new Date().toISOString() });
});
// Primary versioned API v1
app.use("/api/v1", apiLimiter, v1Router);
// Backward-compatibility alias for unversioned /api calls
app.use("/api", apiLimiter, apiRoutes);
// Centralized error handling middleware - prevents stack trace leaks & standardizes error JSON
app.use((err, _req, res, _next) => {
    const statusCode = err?.statusCode || (typeof err?.status === "number" ? err.status : 500);
    const isProd = process.env.NODE_ENV === "production";
    if (!isProd && process.env.NODE_ENV !== "test") {
        console.error("[API Error Handler]:", err);
    }
    res.status(statusCode).json({
        success: false,
        message: isProd && statusCode >= 500
            ? "An internal server error occurred. Please try again."
            : err?.message || "Internal Server Error",
        errors: err?.errors || [],
        data: null,
    });
});
const PORT = process.env.PORT;
export default app;
// Only bind HTTP listener & background queues when running as standalone server (not on Vercel Serverless)
if (!process.env.VERCEL) {
    const server = app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        // Asynchronously initialize bootstrap & background worker without blocking port binding / health checks
        ensureSuperAdminExists().catch((err) => console.error("❌ [Bootstrap] Failed to ensure superadmin:", err?.message || err));
        startQueue().catch((err) => console.error("❌ [Queue] Failed to start queue:", err?.message || err));
    });
    // Graceful shutdown handling for Agenda and Express
    const gracefulShutdown = async () => {
        console.log("Received kill signal, shutting down gracefully...");
        server.close(async () => {
            console.log("HTTP server closed.");
            await stopQueue();
            process.exit(0);
        });
    };
    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);
}

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import apiRoutes, { v1Router } from "./routes/index.js";
import { apiLimiter } from "./middleware/rateLimit.middleware";
import { ensureSuperAdminExists } from "./services/admin/bootstrap.service";
import { startQueue, stopQueue } from "./services/queue.service";
// Initialize express application
const app = express();
// Trust reverse proxy (Render, Cloudflare, Heroku, etc.)
// Enable full reverse proxy trusting for multi-hop architectures (Cloudflare -> Render -> Node)
app.set("trust proxy", true);
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:8080",
    "http://localhost:8081",
    process.env.CLIENT_URL,
    process.env.ADMIN_URL,
].filter(Boolean);
app.use(cors({
    origin: (origin, callback) => {
        if (!origin ||
            allowedOrigins.includes(origin) ||
            /^http:\/\/localhost:\d+$/.test(origin) ||
            /\.vercel\.app$/.test(origin) ||
            /\.onrender\.com$/.test(origin)) {
            callback(null, true);
        }
        else {
            callback(null, true);
        }
    },
    credentials: true,
}));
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
const PORT = process.env.PORT || 5000;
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

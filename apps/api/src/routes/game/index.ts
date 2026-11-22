import { Router } from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import arenaRoutes from "./arena.routes.js";
import studyRoutes from "./study.routes.js";
import guidanceRoutes from "./guidance.routes.js";

const gameRouter = Router();

gameRouter.use("/auth", authRoutes);
gameRouter.use("/user", userRoutes);
gameRouter.use("/arena", arenaRoutes);
gameRouter.use("/study", studyRoutes);
gameRouter.use("/guidance", guidanceRoutes);

export default gameRouter;

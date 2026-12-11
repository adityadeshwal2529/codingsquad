import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import teamRoutes from "./teams.routes.js";
import dashboardRoutes, { statsRouter } from "./dashboard.routes.js";
import potdRoutes from "./potd.routes.js";
import doubtRoutes from "./doubts.routes.js";
import revisionRoutes from "./revision.routes.js";
import noteRoutes from "./notes.routes.js";
import mySpaceRoutes from "./mySpace.routes.js";
import contestRoutes from "./contests.routes.js";
import leaderboardRoutes from "./leaderboard.routes.js";
import meetingRoutes from "./meetings.routes.js";
import settingsRoutes from "./settings.routes.js";
import notificationRoutes from "./notifications.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/teams", teamRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/stats", statsRouter);
router.use("/potd", potdRoutes);
router.use("/doubts", doubtRoutes);
router.use("/revision", revisionRoutes);
router.use("/notes", noteRoutes);
router.use("/my-space", mySpaceRoutes);
router.use("/contests", contestRoutes);
router.use("/leaderboard", leaderboardRoutes);
router.use("/meetings", meetingRoutes);
router.use("/settings", settingsRoutes);
router.use("/notifications", notificationRoutes);

export default router;

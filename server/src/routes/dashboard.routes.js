import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { withTeam } from "../middleware/withTeam.js";
import * as d from "../controllers/dashboard.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/", d.getDashboard);

export const statsRouter = Router();
statsRouter.use(requireAuth, withTeam);
statsRouter.get("/rating", d.ratingHistory);
statsRouter.get("/topics", d.topicStrength);
statsRouter.get("/heatmap", d.heatmap);
statsRouter.get("/activity", d.activityFeed);
statsRouter.get("/leaderboard-preview", d.leaderboardPreview);
statsRouter.get("/open-doubts", d.openDoubts);

export default router;

import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { withTeam } from "../middleware/withTeam.js";
import * as l from "../controllers/leaderboard.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/members", l.teamMembers);
router.get("/contests", l.contestList);
router.get("/contests/:id", l.contestBoard);
router.get("/contest-trend", l.contestTrend);
router.get("/questions", l.questionsBoard);
router.get("/doubts", l.doubtsBoard);
router.get("/rank-history", l.rankHistory);
router.get("/highlights", l.highlights);
router.get("/comparison", l.comparison);

export default router;

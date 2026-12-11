import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { withTeam } from "../middleware/withTeam.js";
import { refreshLimiter } from "../middleware/rateLimiters.js";
import * as s from "../controllers/settings.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/", s.getSettings);
router.post("/platforms/:platform/refresh", refreshLimiter, s.refreshPlatform);
router.delete("/calendar", s.disconnectCalendar);
router.post("/team/regenerate-code", s.regenerateCode);
router.delete("/team/members/:userId", s.removeMember);
router.post("/team/leave", s.leaveTeam);
router.delete("/team", s.deleteTeam);
router.post("/change-password", s.changePassword);
router.delete("/account", s.deleteAccount);
router.patch("/:section", s.saveSection);

export default router;

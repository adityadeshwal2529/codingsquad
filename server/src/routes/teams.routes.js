import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { joinLimiter } from "../middleware/rateLimiters.js";
import * as teams from "../controllers/teams.controller.js";

const router = Router();
router.use(requireAuth);

// Team basics. Everything else works on "my team" (dashboard, potd, doubts, ...) and has its own router.
router.post("/", validate(teams.createTeamSchema), teams.createTeam);
router.post("/join", joinLimiter, validate(teams.joinSchema), teams.joinTeam); // rate limited: stops code guessing
router.get("/me", teams.myTeam);

export default router;

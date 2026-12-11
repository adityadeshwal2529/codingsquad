import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { withTeam } from "../middleware/withTeam.js";
import * as c from "../controllers/contests.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/data", c.getData);
router.post("/:id/rsvp", validate(c.rsvpSchema), c.rsvp);
router.put("/:id/draft", validate(c.draftSchema), c.saveDraft);
router.post("/:id/post-mortem", validate(c.postMortemSchema), c.postPostMortem);

export default router;

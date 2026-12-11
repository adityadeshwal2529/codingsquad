import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { withTeam } from "../middleware/withTeam.js";
import * as m from "../controllers/mySpace.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/meeting-notes", m.meetingNotes);
router.post("/meeting-notes/:meetingId/items/:itemId/toggle", m.toggleActionItem);

export default router;

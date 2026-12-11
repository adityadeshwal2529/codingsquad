import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { withTeam } from "../middleware/withTeam.js";
import * as m from "../controllers/meetings.controller.js";

const router = Router();

// Google redirects the browser here, so it cannot use requireAuth (the signed "state" identifies the user)
router.get("/google/callback", m.googleCallback);

router.use(requireAuth);
router.get("/google/connect", m.googleConnect);

router.use(withTeam);
router.get("/members", m.members);
router.get("/summary", m.summary);
router.get("/", m.list);
router.post("/", validate(m.scheduleSchema), m.schedule);
router.put("/:id/notes", validate(m.notesSchema), m.saveNotes);
router.post("/:id/attend", m.attend);
router.get("/:id/ics", m.downloadIcs);

export default router;

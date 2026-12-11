import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import * as m from "../controllers/mySpace.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", m.listNotes);
router.post("/", validate(m.noteSchema), m.saveNote);
router.delete("/:id", m.removeNote);
router.post("/:id/pin", m.togglePin);

export default router;

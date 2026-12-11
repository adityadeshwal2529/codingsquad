import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { withTeam } from "../middleware/withTeam.js";
import * as potd from "../controllers/potd.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/today", potd.todayPotd);
router.get("/streak", potd.streak);
router.get("/previous", potd.previous);
router.get("/:id/feed", potd.feed); // other members' approaches are only sent after you submitted
router.post("/:id/entry", validate(potd.entrySchema), potd.submit);
router.post("/:id/revision", potd.addToRevision);
router.post("/:id/hint", potd.hint);

export default router;

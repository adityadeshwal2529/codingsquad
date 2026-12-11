import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { withTeam } from "../middleware/withTeam.js";
import * as d from "../controllers/doubts.controller.js";

const router = Router();
router.use(requireAuth, withTeam);

router.get("/members", d.members);
router.get("/context", d.context);
router.get("/", d.list);
router.post("/", validate(d.createSchema), d.create);
router.patch("/:id", validate(d.updateSchema), d.update);
router.delete("/:id", d.remove);
router.post("/:id/replies", validate(d.replySchema), d.addReply);
router.post("/:id/accept", validate(d.acceptSchema), d.acceptReply);

export default router;

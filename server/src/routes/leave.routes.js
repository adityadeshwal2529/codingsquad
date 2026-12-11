import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import * as leave from "../controllers/leave.controller.js";

const router = Router();
router.use(requireAuth);

router.post("/", validate(leave.leaveSchema), leave.createLeave);
router.post("/:id/vote", validate(leave.voteSchema), leave.vote);
router.delete("/:id", leave.cancelLeave);

export default router;

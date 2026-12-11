import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import * as practice from "../controllers/practice.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", practice.getGoal);
router.post("/", validate(practice.goalSchema), practice.saveGoal);

export default router;

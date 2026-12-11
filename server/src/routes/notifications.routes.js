import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import * as notifications from "../controllers/notifications.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", notifications.list);
router.post("/read", validate(notifications.readSchema), notifications.markRead);

export default router;

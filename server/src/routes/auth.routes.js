import { Router } from "express";
import { authLimiter } from "../middleware/rateLimiters.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  googleSchema,
  preferencesSchema,
  googleLogin,
  me,
  logout,
  updatePreferences,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/google", authLimiter, validate(googleSchema), googleLogin);
router.post("/logout", logout);

router.get("/me", requireAuth, me);
router.patch("/preferences", requireAuth, validate(preferencesSchema), updatePreferences);

export default router;

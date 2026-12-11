import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { profileSchema, getProfile, saveProfile } from "../controllers/profile.controller.js";
import { refreshLimiter } from "../middleware/rateLimiters.js";
import { platformStatus, refreshProfile } from "../controllers/refresh.controller.js";

const router = Router();

router.use(requireAuth);

router.get("/", getProfile);
router.patch("/", validate(profileSchema), saveProfile);

// Step 5 mein yahan POST /refresh judega (platform data refresh)

router.get("/platforms", platformStatus);
router.post("/refresh", refreshLimiter, refreshProfile);
export default router;
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import * as m from "../controllers/mySpace.controller.js";

const router = Router();
router.use(requireAuth);

router.get("/", m.listRevision);
router.post("/", validate(m.revisionSchema), m.addRevision);
router.patch("/:id", validate(m.revisedSchema), m.markRevised);

export default router;

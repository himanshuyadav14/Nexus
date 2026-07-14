import { Router } from "express";
import rateLimit from "express-rate-limit";
import { AIController } from "./ai.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { env } from "../../config/env.config";

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === "development" ? 200 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI requests, please try again later.",
    errors: [],
  },
});

router.use(authenticate, aiLimiter);

router.post("/improve", asyncHandler(AIController.improve));
router.post("/summarize", asyncHandler(AIController.summarize));
router.post("/continue", asyncHandler(AIController.continue));
router.post(
  "/generate-task-description",
  asyncHandler(AIController.generateTaskDescription)
);

export const aiRoutes = router;
export default aiRoutes;

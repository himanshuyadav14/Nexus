import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validate } from "../../middlewares/validate.middleware";
import { registerSchema, loginSchema } from "./auth.validation";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.post(
  "/register",
  validate(registerSchema),
  asyncHandler(AuthController.register)
);

router.post(
  "/login",
  validate(loginSchema),
  asyncHandler(AuthController.login)
);

router.post(
  "/logout",
  asyncHandler(AuthController.logout)
);

router.post(
  "/forgot-password",
  asyncHandler(AuthController.forgotPassword)
);

router.post(
  "/reset-password",
  asyncHandler(AuthController.resetPassword)
);

export const authRoutes = router;
export default authRoutes;

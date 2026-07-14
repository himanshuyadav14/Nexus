import { Router } from "express";
import { UserController } from "./user.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

// Secure route using authenticate middleware
router.get("/me", authenticate, asyncHandler(UserController.getMe));

export const userRoutes = router;
export default userRoutes;

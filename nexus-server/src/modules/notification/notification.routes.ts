import { Router } from "express";
import { NotificationController } from "./notification.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.use(authenticate);

router.get("/", asyncHandler(NotificationController.list));

router.patch(
  "/read-all",
  asyncHandler(NotificationController.markAllAsRead)
);

router.patch(
  "/:id/read",
  asyncHandler(NotificationController.markAsRead)
);

router.delete("/:id", asyncHandler(NotificationController.remove));

export const notificationRoutes = router;
export default notificationRoutes;

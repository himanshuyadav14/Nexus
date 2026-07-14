import { Router } from "express";
import { ChatController } from "./chat.controller";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";

const router = Router({ mergeParams: true });

router.use(workspaceContext);

router.get(
  "/",
  authorize(ROLES.MEMBER),
  asyncHandler(ChatController.getHistory)
);

export const chatRoutes = router;
export default chatRoutes;

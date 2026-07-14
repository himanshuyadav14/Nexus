import { Router } from "express";
import { ActivityController } from "./activity.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceContext);

router.get(
  "/",
  authorize(ROLES.MEMBER),
  asyncHandler(ActivityController.workspaceFeed)
);

router.get(
  "/projects/:projectId",
  authorize(ROLES.MEMBER),
  asyncHandler(ActivityController.projectFeed)
);

export const activityRoutes = router;
export default activityRoutes;

import { Router } from "express";
import { WorkspaceController } from "./workspace.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { upload } from "../../middlewares/upload.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";
import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
} from "./workspace.validation";
import { memberRoutes } from "../member/member.routes";
import { invitationRoutes } from "../invitation/invitation.routes";
import { chatRoutes } from "../chat/chat.routes";

const router = Router();

// All workspace routes require authentication
router.use(authenticate);

router.post(
  "/",
  validate(createWorkspaceSchema),
  asyncHandler(WorkspaceController.create)
);

router.get("/", asyncHandler(WorkspaceController.list));

// Nested member, invitation & chat routes (param: workspaceId)
router.use("/:workspaceId/members", memberRoutes);
router.use("/:workspaceId/invitations", invitationRoutes);
router.use("/:workspaceId/chat", chatRoutes);

router.get(
  "/:workspaceId/dashboard",
  workspaceContext,
  asyncHandler(WorkspaceController.dashboard)
);

router.get(
  "/:workspaceId",
  workspaceContext,
  asyncHandler(WorkspaceController.getOne)
);

router.patch(
  "/:workspaceId",
  workspaceContext,
  authorize(ROLES.ADMIN),
  validate(updateWorkspaceSchema),
  asyncHandler(WorkspaceController.update)
);

router.patch(
  "/:workspaceId/logo",
  workspaceContext,
  authorize(ROLES.ADMIN),
  upload.single("logo"),
  asyncHandler(WorkspaceController.updateLogo)
);

router.delete(
  "/:workspaceId",
  workspaceContext,
  authorize(ROLES.OWNER),
  asyncHandler(WorkspaceController.remove)
);

export const workspaceRoutes = router;
export default workspaceRoutes;

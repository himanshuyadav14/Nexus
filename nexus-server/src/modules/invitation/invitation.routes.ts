import { Router } from "express";
import { z } from "zod";
import { InvitationController } from "./invitation.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";

const createInvitationSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
});

const acceptInvitationSchema = z.object({
  token: z.string().min(1, "Invitation token is required"),
});

const acceptMineSchema = z.object({
  invitationId: z.string().min(1, "Invitation id is required"),
});

/**
 * Workspace-scoped invitation routes
 * Mounted at /api/workspaces/:workspaceId/invitations
 */
const router = Router({ mergeParams: true });

router.use(workspaceContext);

router.post(
  "/",
  authorize(ROLES.ADMIN),
  validate(createInvitationSchema),
  asyncHandler(InvitationController.create)
);

router.get(
  "/",
  authorize(ROLES.ADMIN),
  asyncHandler(InvitationController.list)
);

router.delete(
  "/:invitationId",
  authorize(ROLES.ADMIN),
  asyncHandler(InvitationController.remove)
);

/**
 * Public / auth invitation routes (token-based)
 * Mounted at /api/invitations
 */
const publicRouter = Router();

publicRouter.get(
  "/verify/:token",
  asyncHandler(InvitationController.verify)
);

publicRouter.get(
  "/mine",
  authenticate,
  asyncHandler(InvitationController.listMine)
);

publicRouter.post(
  "/accept",
  authenticate,
  validate(acceptInvitationSchema),
  asyncHandler(InvitationController.accept)
);

publicRouter.post(
  "/accept-mine",
  authenticate,
  validate(acceptMineSchema),
  asyncHandler(InvitationController.acceptMine)
);

export const invitationRoutes = router;
export const publicInvitationRoutes = publicRouter;
export default invitationRoutes;

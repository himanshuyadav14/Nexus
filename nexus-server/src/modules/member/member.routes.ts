import { Router } from "express";
import { z } from "zod";
import { MemberController } from "./member.controller";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";

const updateRoleSchema = z.object({
  role: z.enum(["ADMIN", "MEMBER"]),
});

const router = Router({ mergeParams: true });

// All member routes require workspace membership
router.use(workspaceContext);

router.get("/", asyncHandler(MemberController.list));

router.get("/me", asyncHandler(MemberController.getMe));

router.patch(
  "/:memberId/role",
  authorize(ROLES.ADMIN),
  validate(updateRoleSchema),
  asyncHandler(MemberController.updateRole)
);

router.delete(
  "/:memberId",
  authorize(ROLES.ADMIN),
  asyncHandler(MemberController.remove)
);

export const memberRoutes = router;
export default memberRoutes;

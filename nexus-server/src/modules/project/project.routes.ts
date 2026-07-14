import { Router } from "express";
import { ProjectController } from "./project.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";
import {
  createProjectSchema,
  updateProjectSchema,
} from "./project.validation";

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceContext);

// Any member can create / list / view / edit / star
router.post(
  "/",
  authorize(ROLES.MEMBER),
  validate(createProjectSchema),
  asyncHandler(ProjectController.create)
);

router.get("/", authorize(ROLES.MEMBER), asyncHandler(ProjectController.list));

router.get(
  "/:projectId",
  authorize(ROLES.MEMBER),
  asyncHandler(ProjectController.getOne)
);

router.patch(
  "/:projectId",
  authorize(ROLES.MEMBER),
  validate(updateProjectSchema),
  asyncHandler(ProjectController.update)
);

router.patch(
  "/:projectId/star",
  authorize(ROLES.MEMBER),
  asyncHandler(ProjectController.toggleStar)
);

// Admin+ required to archive or hard-delete
router.patch(
  "/:projectId/archive",
  authorize(ROLES.ADMIN),
  asyncHandler(ProjectController.toggleArchive)
);

router.delete(
  "/:projectId",
  authorize(ROLES.ADMIN),
  asyncHandler(ProjectController.remove)
);

export const projectRoutes = router;
export default projectRoutes;

import { Router } from "express";
import { TaskController } from "./task.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  updateTaskAssigneeSchema,
  reorderTasksSchema,
} from "./task.validation";

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceContext);

// All task mutations/views require MEMBER+ (per architecture)
router.post(
  "/",
  authorize(ROLES.MEMBER),
  validate(createTaskSchema),
  asyncHandler(TaskController.create)
);

router.get("/", authorize(ROLES.MEMBER), asyncHandler(TaskController.list));

router.patch(
  "/reorder",
  authorize(ROLES.MEMBER),
  validate(reorderTasksSchema),
  asyncHandler(TaskController.reorder)
);

router.get(
  "/:taskId",
  authorize(ROLES.MEMBER),
  asyncHandler(TaskController.getOne)
);

router.patch(
  "/:taskId",
  authorize(ROLES.MEMBER),
  validate(updateTaskSchema),
  asyncHandler(TaskController.update)
);

router.patch(
  "/:taskId/status",
  authorize(ROLES.MEMBER),
  validate(updateTaskStatusSchema),
  asyncHandler(TaskController.updateStatus)
);

router.patch(
  "/:taskId/assignee",
  authorize(ROLES.MEMBER),
  validate(updateTaskAssigneeSchema),
  asyncHandler(TaskController.updateAssignee)
);

router.delete(
  "/:taskId",
  authorize(ROLES.MEMBER),
  asyncHandler(TaskController.remove)
);

export const taskRoutes = router;
export default taskRoutes;

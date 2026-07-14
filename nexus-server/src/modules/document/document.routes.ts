import { Router } from "express";
import { DocumentController } from "./document.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";
import {
  createDocumentSchema,
  updateDocumentSchema,
} from "./document.validation";

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceContext);

router.post(
  "/",
  authorize(ROLES.MEMBER),
  validate(createDocumentSchema),
  asyncHandler(DocumentController.create)
);

router.get("/", authorize(ROLES.MEMBER), asyncHandler(DocumentController.list));

router.get(
  "/:id",
  authorize(ROLES.MEMBER),
  asyncHandler(DocumentController.getById)
);

router.put(
  "/:id",
  authorize(ROLES.MEMBER),
  validate(updateDocumentSchema),
  asyncHandler(DocumentController.update)
);

router.delete(
  "/:id",
  authorize(ROLES.MEMBER),
  asyncHandler(DocumentController.remove)
);

export const documentRoutes = router;
export default documentRoutes;

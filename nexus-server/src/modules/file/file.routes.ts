import { Router } from "express";
import { FileController } from "./file.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { upload } from "../../middlewares/upload.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceContext);

router.post(
  "/upload",
  authorize(ROLES.MEMBER),
  upload.single("file"),
  asyncHandler(FileController.upload)
);

router.get("/", authorize(ROLES.MEMBER), asyncHandler(FileController.list));

router.delete(
  "/:fileId",
  authorize(ROLES.MEMBER),
  asyncHandler(FileController.remove)
);

export const fileRoutes = router;
export default fileRoutes;

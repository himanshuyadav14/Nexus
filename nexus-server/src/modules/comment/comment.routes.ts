import { Router } from "express";
import { z } from "zod";
import { CommentController } from "./comment.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { workspaceContext } from "../../middlewares/workspaceContext.middleware";
import { authorize } from "../../middlewares/authorize.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { ROLES } from "../../constants/roles";

const attachmentSchema = z.object({
  url: z.string().url(),
  publicId: z.string().optional(),
  name: z.string().optional(),
  mimeType: z.string().optional(),
});

const addCommentSchema = z
  .object({
    content: z
      .string()
      .trim()
      .max(2000, "Comment cannot exceed 2000 characters")
      .optional()
      .default(""),
    mentionIds: z.array(z.string()).optional().default([]),
    mentionEveryone: z.boolean().optional().default(false),
    attachments: z.array(attachmentSchema).optional().default([]),
  })
  .refine(
    (data) =>
      (data.content && data.content.trim().length > 0) ||
      (data.attachments && data.attachments.length > 0),
    { message: "Comment requires text content or at least one attachment" }
  );

const router = Router({ mergeParams: true });

router.use(authenticate, workspaceContext);

router.post(
  "/",
  authorize(ROLES.MEMBER),
  validate(addCommentSchema),
  asyncHandler(CommentController.add)
);

router.get("/", authorize(ROLES.MEMBER), asyncHandler(CommentController.list));

router.delete(
  "/:commentId",
  authorize(ROLES.MEMBER),
  asyncHandler(CommentController.remove)
);

export const commentRoutes = router;
export default commentRoutes;

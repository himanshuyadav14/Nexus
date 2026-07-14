import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { corsOptions } from "./config/cors.config";
import { env } from "./config/env.config";
import { errorMiddleware } from "./middlewares/error.middleware";
import { ApiResponse } from "./utils/ApiResponse";

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────
app.use(helmet());
app.use(cors(corsOptions));

// ─── Rate Limiting ─────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.NODE_ENV === "development" ? 999999 : 100, // frictionless local dev
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
    errors: [],
  },
});
app.use(globalLimiter);

// ─── Request Parsing ───────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// ─── Logging ───────────────────────────────────────────────────────────────
if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// ─── Health Check ─────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  ApiResponse.success(res, 200, "OK", {
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ────────────────────────────────────────────────────────────
import { authRoutes } from "./modules/auth/auth.routes";
import { userRoutes } from "./modules/user/user.routes";
import { workspaceRoutes } from "./modules/workspace/workspace.routes";
import { publicInvitationRoutes } from "./modules/invitation/invitation.routes";
import { projectRoutes } from "./modules/project/project.routes";
import { taskRoutes } from "./modules/task/task.routes";
import { fileRoutes } from "./modules/file/file.routes";
import { activityRoutes } from "./modules/activity/activity.routes";
import { searchRoutes } from "./modules/search/search.routes";
import { aiRoutes } from "./modules/ai/ai.routes";
import { documentRoutes } from "./modules/document/document.routes";
import { notificationRoutes } from "./modules/notification/notification.routes";
import { commentRoutes } from "./modules/comment/comment.routes";

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/invitations", publicInvitationRoutes);
app.use("/api/workspaces/:workspaceId/projects", projectRoutes);
app.use(
  "/api/workspaces/:workspaceId/projects/:projectId/tasks",
  taskRoutes
);
app.use(
  "/api/workspaces/:workspaceId/projects/:projectId/tasks/:taskId/comments",
  commentRoutes
);
app.use(
  "/api/workspaces/:workspaceId/projects/:projectId/files",
  fileRoutes
);
app.use(
  "/api/workspaces/:workspaceId/projects/:projectId/documents",
  documentRoutes
);
app.use("/api/workspaces/:workspaceId/activity", activityRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notifications", notificationRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    errors: [],
  });
});

// ─── Global Error Handler (must be last) ──────────────────────────────────
app.use(errorMiddleware);

export default app;

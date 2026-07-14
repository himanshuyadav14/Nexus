import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { parse as parseCookie } from "cookie";
import { env } from "./env.config";
import { verifyToken } from "../utils/token.util";
import { ChatService } from "../modules/chat/chat.service";

let io: Server | null = null;

declare module "socket.io" {
  interface SocketData {
    userId?: string;
  }
}

/**
 * Attach Socket.IO to the HTTP server and register realtime listeners.
 */
export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  io.use((socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;
      if (!rawCookie) {
        console.warn("[socket] Auth failed: no cookie header");
        return next(new Error("Authentication required"));
      }

      const parsed = parseCookie(rawCookie);
      const token = parsed.jwt;
      if (!token) {
        console.warn("[socket] Auth failed: jwt cookie missing");
        return next(new Error("Authentication required"));
      }

      const decoded = verifyToken(token);
      socket.data.userId = decoded.userId;
      next();
    } catch (err) {
      console.warn("[socket] Auth failed:", err instanceof Error ? err.message : err);
      next(new Error("Session expired or invalid"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId = socket.data.userId;
    if (userId) {
      // Personal room for direct notification fan-out
      socket.join(`user:${userId}`);
    }

    socket.on("join-workspace", (workspaceId: string) => {
      if (typeof workspaceId !== "string" || !workspaceId) return;
      socket.join(`workspace:${workspaceId}`);
    });

    socket.on("leave-workspace", (workspaceId: string) => {
      if (typeof workspaceId !== "string" || !workspaceId) return;
      socket.leave(`workspace:${workspaceId}`);
    });

    socket.on("join-project", (projectId: string) => {
      if (typeof projectId !== "string" || !projectId) return;
      socket.join(`project:${projectId}`);
    });

    socket.on("leave-project", (projectId: string) => {
      if (typeof projectId !== "string" || !projectId) return;
      socket.leave(`project:${projectId}`);
    });

    socket.on(
      "send-message",
      async (payload: {
        workspaceId?: string;
        content?: string;
        mentions?: {
          kind: "USER" | "PROJECT" | "TASK";
          id: string;
          label: string;
        }[];
      }) => {
        try {
          if (!userId) {
            socket.emit("error", { message: "Unauthenticated" });
            return;
          }

          const workspaceId = payload?.workspaceId;
          const content = payload?.content;
          if (!workspaceId || !content?.trim()) {
            socket.emit("error", { message: "Invalid message payload" });
            return;
          }

          const message = await ChatService.saveMessage(
            workspaceId,
            userId,
            content,
            payload.mentions || []
          );

          io?.to(`workspace:${workspaceId}`).emit("message-received", message);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Failed to send message";
          socket.emit("error", { message });
        }
      }
    );
  });

  return io;
}

/**
 * Access the shared Socket.IO instance (after initSocket).
 */
export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }
  return io;
}

/**
 * Safely emit an event — no-ops if sockets are not ready yet.
 */
export function emitToRoom(
  room: string,
  event: string,
  payload: unknown
): void {
  if (!io) return;
  io.to(room).emit(event, payload);
}

export default { initSocket, getIO, emitToRoom };

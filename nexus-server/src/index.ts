import http from "http";
import app from "./app";
import { connectDB } from "./config/db.config";
import { env } from "./config/env.config";
import { initSocket } from "./config/socket.config";

const startServer = async () => {
  try {
    await connectDB();

    const server = http.createServer(app);
    initSocket(server);

    server.listen(env.PORT, () => {
      console.log(
        `🚀 Nexus server running on http://localhost:${env.PORT} [${env.NODE_ENV}]`
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

process.on("unhandledRejection", (reason: unknown) => {
  console.error("🔥 Unhandled Rejection:", reason);
  process.exit(1);
});

process.on("uncaughtException", (error: Error) => {
  console.error("🔥 Uncaught Exception:", error);
  process.exit(1);
});

startServer();

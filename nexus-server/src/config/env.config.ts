import dotenv from "dotenv";

dotenv.config();

const _env = {
  PORT: process.env.PORT || "8000",
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGODB_URI: process.env.MONGODB_URI || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
  AI_PROVIDER: (process.env.AI_PROVIDER || "openai") as
    | "openai"
    | "gemini"
    | "claude",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  CLAUDE_API_KEY: process.env.CLAUDE_API_KEY || "",
  SMTP_HOST: process.env.SMTP_HOST || "sandbox.smtp.mailtrap.io",
  SMTP_PORT: Number(process.env.SMTP_PORT || 2525),
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  SMTP_FROM: process.env.SMTP_FROM || "Nexus <noreply@nexusapp.com>",
};

// Validate required env vars at startup
const required: (keyof typeof _env)[] = [
  "MONGODB_URI",
  "JWT_SECRET",
];

required.forEach((key) => {
  if (!_env[key]) {
    console.error(`❌ Missing required environment variable: ${key}`);
    process.exit(1);
  }
});

export const env = _env;

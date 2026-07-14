import { z } from "zod";

export const createDocumentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title cannot exceed 200 characters"),
  emoji: z.string().trim().max(16).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
});

export const updateDocumentSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(200, "Title cannot exceed 200 characters")
      .optional(),
    emoji: z.string().trim().max(16).optional(),
    content: z.record(z.string(), z.unknown()).optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.emoji !== undefined ||
      data.content !== undefined,
    { message: "At least one of title, emoji, or content is required" }
  );

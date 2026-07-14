/**
 * Generate a URL-safe slug from a string.
 * e.g. "My Workspace" → "my-workspace"
 */
export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

/**
 * Append a short random suffix for uniqueness collisions.
 * e.g. "my-workspace" → "my-workspace-a3f2"
 */
export const uniqueSlug = (base: string): string => {
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
};

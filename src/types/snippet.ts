export interface Snippet {
  id: string; // UUID format
  title: string;
  description: string;
  code: string;
  language: string;
  tags: string[];
  category: string;
  isFavorite: boolean;
  folder?: string; // Folder path for organization
  createdAt: string;
  updatedAt: string;
}

export type CreateSnippetInput = Omit<
  Snippet,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateSnippetInput = Partial<CreateSnippetInput>;

export const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "csharp",
  "go",
  "rust",
  "php",
  "ruby",
  "html",
  "css",
  "sql",
  "bash",
  "json",
  "yaml",
  "markdown",
] as const;

export const CATEGORIES = [
  "Algorithm",
  "Component",
  "Hook",
  "Utility",
  "Config",
  "API",
  "Database",
  "Testing",
  "Other",
] as const;

export type Language = (typeof LANGUAGES)[number];
export type Category = (typeof CATEGORIES)[number];

/**
 * Generates a UUID v4 string for unique snippet identification
 * Used for both local and cloud storage to ensure consistent IDs
 */
export function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

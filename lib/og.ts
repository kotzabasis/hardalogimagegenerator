import { PostMeta } from "./types";

export function sanitizeMeta(input: Partial<PostMeta>): PostMeta {
  return {
    title: (input.title ?? "Untitled Hardal Post").trim() || "Untitled Hardal Post",
    author: (input.author ?? "Stelios Kotzampasis").trim() || "Stelios Kotzampasis",
    category: (input.category ?? "General").trim() || "General",
    date: (input.date ?? new Date().toISOString().slice(0, 10)).trim() || new Date().toISOString().slice(0, 10)
  };
}

export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || "hardal-og-image";
}

export function buildOgUrl(basePath: string, post: PostMeta, download = false): string {
  const params = new URLSearchParams({
    title: post.title,
    author: post.author,
    category: post.category,
    date: post.date
  });

  if (download) {
    params.set("download", "1");
  }

  return `${basePath}?${params.toString()}`;
}

export function truncateWithEllipsis(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

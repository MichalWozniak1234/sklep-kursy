export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const mediaBase =
    import.meta.env.VITE_MEDIA_URL ??
    (import.meta.env.VITE_API_URL ?? "https://localhost:7184/api").replace(/\/api\/?$/, "");

  return `${mediaBase}${path.startsWith("/") ? path : `/${path}`}`;
}

export function isCourseAttachmentPath(path: string | null | undefined): boolean {
  return Boolean(path && path.includes("/uploads/course-attachments/"));
}

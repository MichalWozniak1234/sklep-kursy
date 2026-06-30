import { apiClient } from "@/api/axios";

export async function downloadCourseAttachment(
  attachmentPath: string,
  downloadFileName: string,
): Promise<void> {
  const response = await apiClient.get<Blob>("/course-attachments/download", {
    params: { path: attachmentPath },
    responseType: "blob",
  });

  const blobUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = downloadFileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export function isProtectedCourseAttachmentPath(path: string | null | undefined): boolean {
  if (!path) {
    return false;
  }

  return path.includes("/uploads/course-attachments/");
}

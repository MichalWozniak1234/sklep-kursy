import type { ReactNode } from "react";
import { downloadCourseAttachment } from "@/features/course-attachments/api/courseAttachmentsApi";

interface AttachmentDownloadLinkProps {
  attachmentPath: string;
  downloadFileName: string;
  className?: string;
  children: ReactNode;
}

export default function AttachmentDownloadLink({
  attachmentPath,
  downloadFileName,
  className,
  children,
}: AttachmentDownloadLinkProps) {
  return (
    <a
      className={className}
      href="#"
      onClick={(event) => {
        event.preventDefault();
        void downloadCourseAttachment(attachmentPath, downloadFileName);
      }}
    >
      {children}
    </a>
  );
}

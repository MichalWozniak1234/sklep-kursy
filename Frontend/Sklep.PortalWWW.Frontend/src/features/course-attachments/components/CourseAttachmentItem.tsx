import AttachmentDownloadLink from "@/features/course-attachments/components/AttachmentDownloadLink";
import { isCourseAttachmentPath, resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseAttachmentItemProps {
  attachmentPath: string;
  attachmentFileName: string;
  className?: string;
}

export default function CourseAttachmentItem({
  attachmentPath,
  attachmentFileName,
  className = "course-task-attachment-item",
}: CourseAttachmentItemProps) {
  const content = (
    <>
      <span className="course-task-attachment-icon" aria-hidden="true">
        <i className="bi bi-paperclip" />
      </span>
      <span>{attachmentFileName}</span>
      <i className="bi bi-cloud-arrow-down" aria-hidden="true" />
    </>
  );

  if (isCourseAttachmentPath(attachmentPath)) {
    return (
      <AttachmentDownloadLink
        attachmentPath={attachmentPath}
        className={className}
        downloadFileName={attachmentFileName}
      >
        {content}
      </AttachmentDownloadLink>
    );
  }

  const attachmentUrl = resolveMediaUrl(attachmentPath);
  if (!attachmentUrl) {
    return null;
  }

  return (
    <a
      className={className}
      download={attachmentFileName}
      href={attachmentUrl}
      rel="noreferrer"
      target="_blank"
    >
      {content}
    </a>
  );
}

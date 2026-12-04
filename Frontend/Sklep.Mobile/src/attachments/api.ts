import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';

import { env } from '@/config/env';

export function isProtectedCourseAttachmentPath(path: string | null | undefined) {
  return Boolean(path?.includes('/uploads/course-attachments/'));
}

export async function openCourseAttachment(
  token: string,
  attachmentUrl: string,
  fileName?: string | null,
) {
  const safeName = (fileName || 'zalacznik').replace(/[^\w.\-]+/g, '_');

  if (isProtectedCourseAttachmentPath(attachmentUrl)) {
    const url = `${env.apiUrl}/course-attachments/download?path=${encodeURIComponent(attachmentUrl)}`;
    const target = `${FileSystem.cacheDirectory ?? ''}${Date.now()}-${safeName}`;
    const downloaded = await FileSystem.downloadAsync(url, target, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!(await Sharing.isAvailableAsync())) {
      return;
    }
    await Sharing.shareAsync(downloaded.uri, { dialogTitle: safeName });
    return;
  }

  const mediaBase = env.apiUrl.replace(/\/api\/?$/, '');
  const href = /^https?:\/\//i.test(attachmentUrl)
    ? attachmentUrl
    : `${mediaBase}${attachmentUrl.startsWith('/') ? attachmentUrl : `/${attachmentUrl}`}`;
  await Linking.openURL(href);
}

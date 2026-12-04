import { apiRequest } from '@/api';
import type { CourseDeliveryMaterialFolder, CourseDeliveryMaterialItem, CourseDeliveryMaterialLibrary } from '@/course-materials/types';

function query(params: Record<string, string | number | undefined | null>) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

export function getStudentMaterials(token: string, courseId: number, deliveryId: number) {
  return apiRequest<CourseDeliveryMaterialLibrary>(
    `/enrollments/me/courses/${courseId}/materials${query({ deliveryId })}`,
    { token },
  );
}

export function getLecturerMaterials(token: string, courseId: number, deliveryId: number) {
  return apiRequest<CourseDeliveryMaterialLibrary>(
    `/lecturer-courses/me/${courseId}/materials${query({ deliveryId })}`,
    { token },
  );
}

export function createLecturerMaterialFolder(
  token: string,
  courseId: number,
  body: { courseDeliveryId: number; parentFolderId?: number | null; name: string },
) {
  return apiRequest<CourseDeliveryMaterialFolder>(
    `/lecturer-courses/me/${courseId}/material-folders`,
    { method: 'POST', token, body },
  );
}

export function updateLecturerMaterialFolder(
  token: string,
  courseId: number,
  folderId: number,
  body: { name?: string; parentFolderId?: number | null; moveToRoot?: boolean },
) {
  return apiRequest<CourseDeliveryMaterialFolder>(
    `/lecturer-courses/me/${courseId}/material-folders/${folderId}`,
    { method: 'PUT', token, body },
  );
}

export function deleteLecturerMaterialFolder(token: string, courseId: number, folderId: number) {
  return apiRequest<void>(`/lecturer-courses/me/${courseId}/material-folders/${folderId}`, {
    method: 'DELETE',
    token,
  });
}

export function uploadLecturerMaterial(
  token: string,
  courseId: number,
  deliveryId: number,
  file: { uri: string; name: string; mimeType?: string | null },
  folderId?: number | null,
  title?: string,
) {
  const formData = new FormData();
  formData.append(
    'file',
    {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream',
    } as unknown as Blob,
  );
  return apiRequest<CourseDeliveryMaterialItem>(
    `/lecturer-courses/me/${courseId}/materials${query({ deliveryId, folderId, title })}`,
    { method: 'POST', token, body: formData },
  );
}

export function updateLecturerMaterial(
  token: string,
  courseId: number,
  materialId: number,
  body: { title?: string; folderId?: number | null; moveToRoot?: boolean; isPublished?: boolean },
) {
  return apiRequest<CourseDeliveryMaterialItem>(
    `/lecturer-courses/me/${courseId}/materials/${materialId}`,
    { method: 'PUT', token, body },
  );
}

export function deleteLecturerMaterial(token: string, courseId: number, materialId: number) {
  return apiRequest<void>(`/lecturer-courses/me/${courseId}/materials/${materialId}`, {
    method: 'DELETE',
    token,
  });
}

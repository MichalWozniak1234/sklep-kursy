export interface CourseDeliveryMaterialFolder {
  id: number;
  parentFolderId: number | null;
  name: string;
  sortOrder: number;
}

export interface CourseDeliveryMaterialItem {
  id: number;
  folderId: number | null;
  title: string;
  fileName: string;
  attachmentUrl: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface CourseDeliveryMaterialLibrary {
  courseId: number;
  courseDeliveryId: number;
  formName: string;
  courseTitle: string;
  courseCode: string;
  materialsCount: number;
  folders: CourseDeliveryMaterialFolder[];
  materials: CourseDeliveryMaterialItem[];
}

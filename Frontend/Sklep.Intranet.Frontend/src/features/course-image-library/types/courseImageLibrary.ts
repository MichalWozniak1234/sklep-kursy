export interface CourseImageLibraryItem {
  id: number;
  fileName: string;
  imageUrl: string;
  categoryId: number;
  categoryName: string;
  isActive: boolean;
  isAiGenerated: boolean;
}

export interface UpdateCourseImageLibraryItemRequest {
  id: number;
  categoryId: number;
  isActive: boolean;
}

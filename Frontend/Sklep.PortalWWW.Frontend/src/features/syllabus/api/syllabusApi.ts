import { apiClient } from "@/api/axios";
import type { CourseSyllabus, SaveCourseSyllabusRequest } from "@/features/syllabus/types/syllabus";

export const syllabusApi = {
  getStudentSyllabus(courseId: number) {
    return apiClient
      .get<CourseSyllabus>(`/enrollments/me/courses/${courseId}/syllabus`)
      .then((response) => response.data);
  },

  getLecturerSyllabus(courseId: number) {
    return apiClient
      .get<CourseSyllabus>(`/lecturer-courses/me/${courseId}/syllabus`)
      .then((response) => response.data);
  },

  saveLecturerSyllabus(courseId: number, request: SaveCourseSyllabusRequest) {
    return apiClient
      .put<CourseSyllabus>(`/lecturer-courses/me/${courseId}/syllabus`, request)
      .then((response) => response.data);
  },
};

import axios from "axios";
import type { Course, CreateCourseRequest, UpdateCourseRequest } from "../types/course";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const courseApi = {
  async getAllCourses(): Promise<Course[]> {
    const response = await apiClient.get<Course[]>("/courses");
    return response.data;
  },

  async getCourseById(courseId: number): Promise<Course> {
    const response = await apiClient.get<Course>(`/courses/${courseId}`);
    return response.data;
  },

  async createCourse(request: CreateCourseRequest): Promise<void> {
    await apiClient.post("/courses", request);
  },

  async updateCourse(request: UpdateCourseRequest): Promise<void> {
    await apiClient.put(`/courses/${request.id}`, request);
  },

  async deleteCourse(courseId: number): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`);
  },
};
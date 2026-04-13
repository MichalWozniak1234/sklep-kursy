import axios from "axios";
import type {
  CreateLecturerRequest,
  Lecturer,
  UpdateLecturerRequest,
} from "../types/lecturer";

const apiClient = axios.create({
  baseURL: "https://localhost:7279/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const lecturerApi = {
  async getAllLecturers(): Promise<Lecturer[]> {
    const response = await apiClient.get<Lecturer[]>("/lecturers");
    return response.data;
  },

  async getLecturerById(lecturerId: number): Promise<Lecturer> {
    const response = await apiClient.get<Lecturer>(`/lecturers/${lecturerId}`);
    return response.data;
  },

  async createLecturer(request: CreateLecturerRequest): Promise<void> {
    await apiClient.post("/lecturers", request);
  },

  async updateLecturer(request: UpdateLecturerRequest): Promise<void> {
    await apiClient.put(`/lecturers/${request.id}`, request);
  },

  async deleteLecturer(lecturerId: number): Promise<void> {
    await apiClient.delete(`/lecturers/${lecturerId}`);
  },
};

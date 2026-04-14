import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL ?? "https://localhost:7279/api";

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});


import axios from "axios";

export function getCourseImageLibraryApiErrorMessage(
  error: unknown,
  fallbackMessage: string
) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

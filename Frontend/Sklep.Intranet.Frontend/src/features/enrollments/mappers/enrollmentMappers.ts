import axios from "axios";
import type {
  Enrollment,
  UpdateEnrollmentStatusRequest,
} from "@/features/enrollments/types/enrollment";
import type { EnrollmentStatusFormState } from "@/features/enrollments/types/enrollmentForm";

export function toEnrollmentStatusFormState(
  enrollment: Enrollment
): EnrollmentStatusFormState {
  return {
    id: enrollment.id,
    status: enrollment.status.toString(),
    completedAt: enrollment.completedAt ? enrollment.completedAt.slice(0, 16) : "",
    expiresAt: enrollment.expiresAt ? enrollment.expiresAt.slice(0, 16) : "",
  };
}

export function toUpdateEnrollmentStatusRequest(
  formState: EnrollmentStatusFormState
): UpdateEnrollmentStatusRequest {
  return {
    id: formState.id!,
    status: Number(formState.status),
    completedAt: formState.completedAt ? new Date(formState.completedAt).toISOString() : null,
    expiresAt: formState.expiresAt ? new Date(formState.expiresAt).toISOString() : null,
  };
}

export function getEnrollmentsApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }

    if (error.code === "ECONNABORTED" || error.code === "ERR_NETWORK") {
      return "Serwer nie odpowiedział na czas. Spróbuj węższego filtra albo odśwież stronę.";
    }
  }

  return fallbackMessage;
}

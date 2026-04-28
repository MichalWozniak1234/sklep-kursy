import { createContext, useContext } from "react";

interface AdminFeedbackContextValue {
  errorMessage?: string;
  successMessage?: string;
}

export const AdminFeedbackContext = createContext<AdminFeedbackContextValue>({
  errorMessage: "",
  successMessage: "",
});

export function useAdminFeedback() {
  return useContext(AdminFeedbackContext);
}

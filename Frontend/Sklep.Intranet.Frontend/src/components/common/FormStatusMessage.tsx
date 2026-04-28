import { useEffect, useState } from "react";
import { useAdminFeedback } from "./AdminFeedbackContext";

const DISMISS_DELAY_MS = 8000;

export default function FormStatusMessage() {
  const { errorMessage, successMessage } = useAdminFeedback();
  const currentMessage = errorMessage || successMessage || "";
  const currentType = errorMessage ? "error" : "success";
  const messageKey = `${currentType}:${currentMessage}`;
  const [dismissedMessageKey, setDismissedMessageKey] = useState("");

  useEffect(() => {
    if (!currentMessage) {
      const resetTimeoutId = window.setTimeout(() => {
        setDismissedMessageKey("");
      }, 0);

      return () => window.clearTimeout(resetTimeoutId);
    }

    const timeoutId = window.setTimeout(() => {
      setDismissedMessageKey(messageKey);
    }, DISMISS_DELAY_MS);

    return () => window.clearTimeout(timeoutId);
  }, [currentMessage, messageKey]);

  if (!currentMessage || dismissedMessageKey === messageKey) {
    return null;
  }

  return (
    <div
      className={`form-status-message form-status-message-${currentType}`}
      role={currentType === "error" ? "alert" : "status"}
    >
      {currentMessage}
    </div>
  );
}

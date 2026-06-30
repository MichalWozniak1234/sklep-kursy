import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAdminFeedback } from "./AdminFeedbackContext";

const DISMISS_DELAY_MS = 8000;

export default function FormStatusMessage() {
  const { errorMessage, successMessage } = useAdminFeedback();
  const currentMessage = errorMessage || successMessage || "";
  const currentType = errorMessage ? "error" : "success";
  const messageKey = `${currentType}:${currentMessage}`;
  const [dismissedMessageKey, setDismissedMessageKey] = useState("");

  useEffect(() => {
    setDismissedMessageKey("");
  }, [messageKey]);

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

  const handleDismiss = () => {
    setDismissedMessageKey(messageKey);
  };

  if (!currentMessage || dismissedMessageKey === messageKey) {
    return null;
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="form-status-toast-container" aria-live="polite">
      <div
        className={`form-status-message form-status-message-${currentType}`}
        role={currentType === "error" ? "alert" : "status"}
      >
        <button
          aria-label="Zamknij komunikat"
          className="form-status-message-close"
          onClick={handleDismiss}
          type="button"
        >
          ×
        </button>
        <span className="form-status-message-text">{currentMessage}</span>
      </div>
    </div>,
    document.body,
  );
}

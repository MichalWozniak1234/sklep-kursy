import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const DISMISS_DELAY_MS = 8000;

interface FormStatusToastProps {
  errorMessage?: string;
  successMessage?: string;
}

export default function FormStatusToast({
  errorMessage = "",
  successMessage = "",
}: FormStatusToastProps) {
  const currentMessage = errorMessage || successMessage;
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

  if (!currentMessage || dismissedMessageKey === messageKey || typeof document === "undefined") {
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
          onClick={() => setDismissedMessageKey(messageKey)}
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

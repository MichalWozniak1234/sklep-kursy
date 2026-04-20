import { useCallback, useState } from "react";

interface CrudActionConfig {
  action: () => Promise<void>;
  errorMessage: string;
  getErrorMessage?: (error: unknown) => string;
  logLabel: string;
  successMessage?: string;
}

export function useCrudActions(
  setErrorMessage: (message: string) => void,
  setSuccessMessage?: (message: string) => void
) {
  const [isSaving, setIsSaving] = useState(false);

  const executeCrudAction = useCallback(
    async ({
      action,
      errorMessage,
      getErrorMessage,
      logLabel,
      successMessage,
    }: CrudActionConfig) => {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage?.("");

      try {
        await action();
        if (successMessage) {
          setSuccessMessage?.(successMessage);
        }
        return true;
      } catch (error) {
        console.error(`Error while ${logLabel}:`, error);
        setErrorMessage(getErrorMessage ? getErrorMessage(error) : errorMessage);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [setErrorMessage, setSuccessMessage]
  );

  return {
    isSaving,
    executeCrudAction,
  };
}

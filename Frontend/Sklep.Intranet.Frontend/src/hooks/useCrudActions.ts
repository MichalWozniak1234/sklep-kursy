import { useCallback, useState } from "react";

interface CrudActionConfig {
  action: () => Promise<void>;
  errorMessage: string;
  getErrorMessage?: (error: unknown) => string;
  logLabel: string;
}

export function useCrudActions(setErrorMessage: (message: string) => void) {
  const [isSaving, setIsSaving] = useState(false);

  const executeCrudAction = useCallback(
    async ({ action, errorMessage, getErrorMessage, logLabel }: CrudActionConfig) => {
      setIsSaving(true);
      setErrorMessage("");

      try {
        await action();
        return true;
      } catch (error) {
        console.error(`Error while ${logLabel}:`, error);
        setErrorMessage(getErrorMessage ? getErrorMessage(error) : errorMessage);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [setErrorMessage]
  );

  return {
    isSaving,
    executeCrudAction,
  };
}

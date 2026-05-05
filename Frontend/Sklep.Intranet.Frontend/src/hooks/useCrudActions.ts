import { useCallback, useState } from "react";

interface CrudActionConfig<TResult = void> {
  action: () => Promise<TResult>;
  errorMessage: string;
  getErrorMessage?: (error: unknown) => string;
  logLabel: string;
  successMessage?: string;
}

interface CrudActionResult<TResult> {
  data: TResult | null;
  wasSuccessful: boolean;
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

  const executeCrudActionWithResult = useCallback(
    async <TResult,>({
      action,
      errorMessage,
      getErrorMessage,
      logLabel,
      successMessage,
    }: CrudActionConfig<TResult>): Promise<CrudActionResult<TResult>> => {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage?.("");

      try {
        const data = await action();
        if (successMessage) {
          setSuccessMessage?.(successMessage);
        }
        return { data, wasSuccessful: true };
      } catch (error) {
        console.error(`Error while ${logLabel}:`, error);
        setErrorMessage(getErrorMessage ? getErrorMessage(error) : errorMessage);
        return { data: null, wasSuccessful: false };
      } finally {
        setIsSaving(false);
      }
    },
    [setErrorMessage, setSuccessMessage]
  );

  return {
    isSaving,
    executeCrudAction,
    executeCrudActionWithResult,
  };
}

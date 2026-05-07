import axios from "axios";
import type {
  DeliveryMode,
  CreateDeliveryModeRequest,
  UpdateDeliveryModeRequest,
} from "@/features/delivery-modes/types/deliveryMode";
import type { DeliveryModeFormState } from "@/features/delivery-modes/types/deliveryModeForm";
import { createValidationResult } from "@/utils/validation";

export function toDeliveryModeFormState(deliveryMode: DeliveryMode): DeliveryModeFormState {
  return {
    id: deliveryMode.id,
    name: deliveryMode.name,
  };
}

export function getDeliveryModeValidationResult(formState: DeliveryModeFormState) {
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [["name", nameMissing ? "Uzupelnij nazwe trybu realizacji." : null]],
    [...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getDeliveryModesApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateDeliveryModeRequest(
  formState: DeliveryModeFormState
): CreateDeliveryModeRequest {
  return {
    name: formState.name.trim(),
  };
}

export function toUpdateDeliveryModeRequest(
  formState: DeliveryModeFormState
): UpdateDeliveryModeRequest {
  if (formState.id === null) {
    throw new Error("Delivery mode id is required.");
  }

  return {
    id: formState.id,
    name: formState.name.trim(),
  };
}

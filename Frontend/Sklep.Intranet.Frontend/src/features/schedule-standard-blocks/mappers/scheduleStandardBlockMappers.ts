import axios from "axios";
import {
  minutesToTimeInputValue,
  timeInputValueToMinutes,
} from "@/features/schedule/utils/scheduleBlockHours";
import type {
  CreateScheduleStandardBlockRequest,
  ScheduleStandardBlock,
  UpdateScheduleStandardBlockRequest,
} from "@/features/schedule-standard-blocks/types/scheduleStandardBlock";
import type { ScheduleStandardBlockFormState } from "@/features/schedule-standard-blocks/types/scheduleStandardBlockForm";
import { createValidationResult } from "@/utils/validation";

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function formatBlockDurationMinutes(startMinutes: number, endMinutes: number): string {
  const duration = Math.max(0, endMinutes - startMinutes);
  const hours = Math.floor(duration / 60);
  const minutes = duration % 60;
  return minutes > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}min` : `${hours}h`;
}

export function toScheduleStandardBlockFormState(
  block: ScheduleStandardBlock
): ScheduleStandardBlockFormState {
  return {
    id: block.id,
    sortOrder: String(block.sortOrder),
    startTime: minutesToTimeInputValue(block.startMinutes),
    endTime: minutesToTimeInputValue(block.endMinutes),
    isActive: block.isActive,
  };
}

export function getScheduleStandardBlockValidationResult(formState: ScheduleStandardBlockFormState) {
  const sortOrder = Number(formState.sortOrder);
  const sortOrderInvalid = !Number.isFinite(sortOrder) || sortOrder < 0 || !Number.isInteger(sortOrder);
  const startTimeInvalid = !timePattern.test(formState.startTime.trim());
  const endTimeInvalid = !timePattern.test(formState.endTime.trim());

  let endTimeError: string | null = endTimeInvalid ? "Podaj godzine zakonczenia (GG:MM)." : null;
  if (!startTimeInvalid && !endTimeInvalid) {
    const startMinutes = timeInputValueToMinutes(formState.startTime);
    const endMinutes = timeInputValueToMinutes(formState.endTime);
    if (startMinutes == null || endMinutes == null || startMinutes >= endMinutes) {
      endTimeError = "Godzina zakonczenia musi byc pozniejsza niz rozpoczecia.";
    }
  }

  return createValidationResult(
    [
      ["sortOrder", sortOrderInvalid ? "Podaj nieujemna liczbe calkowita." : null],
      ["startTime", startTimeInvalid ? "Podaj godzine rozpoczecia (GG:MM)." : null],
      ["endTime", endTimeError],
    ],
    [
      ...(sortOrderInvalid ? ["Kolejnosc"] : []),
      ...(startTimeInvalid || endTimeError ? ["Godziny"] : []),
    ]
  );
}

export function getScheduleStandardBlocksApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

function toMinutesPayload(formState: ScheduleStandardBlockFormState) {
  const startMinutes = timeInputValueToMinutes(formState.startTime.trim());
  const endMinutes = timeInputValueToMinutes(formState.endTime.trim());
  if (startMinutes == null || endMinutes == null) {
    throw new Error("Invalid block time range.");
  }

  return {
    sortOrder: Number(formState.sortOrder),
    startMinutes,
    endMinutes,
    isActive: formState.isActive,
  };
}

export function toCreateScheduleStandardBlockRequest(
  formState: ScheduleStandardBlockFormState
): CreateScheduleStandardBlockRequest {
  return toMinutesPayload(formState);
}

export function toUpdateScheduleStandardBlockRequest(
  formState: ScheduleStandardBlockFormState
): UpdateScheduleStandardBlockRequest {
  if (formState.id === null) {
    throw new Error("Schedule standard block id is required.");
  }

  return {
    id: formState.id,
    ...toMinutesPayload(formState),
  };
}

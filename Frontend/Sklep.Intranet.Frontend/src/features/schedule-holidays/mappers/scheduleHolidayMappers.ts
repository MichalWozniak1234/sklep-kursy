import axios from "axios";
import type {
  CreateScheduleHolidayRequest,
  ScheduleHoliday,
  UpdateScheduleHolidayRequest,
} from "@/features/schedule-holidays/types/scheduleHoliday";
import type { ScheduleHolidayFormState } from "@/features/schedule-holidays/types/scheduleHolidayForm";
import { createValidationResult } from "@/utils/validation";

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeScheduleHolidayDate(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 10) {
    return trimmed.slice(0, 10);
  }

  return trimmed;
}

export function toScheduleHolidayFormState(holiday: ScheduleHoliday): ScheduleHolidayFormState {
  return {
    id: holiday.id,
    date: normalizeScheduleHolidayDate(holiday.date),
    name: holiday.name,
    isActive: holiday.isActive,
  };
}

export function getScheduleHolidayValidationResult(formState: ScheduleHolidayFormState) {
  const dateRaw = normalizeScheduleHolidayDate(formState.date);
  const dateInvalid = dateRaw === "" || !isoDatePattern.test(dateRaw);
  const nameMissing = !formState.name.trim();

  return createValidationResult(
    [
      ["date", dateInvalid ? "Wybierz prawidlowa date (RRRR-MM-DD)." : null],
      ["name", nameMissing ? "Uzupelnij nazwe dnia wolnego." : null],
    ],
    [...(dateInvalid ? ["Data"] : []), ...(nameMissing ? ["Nazwa"] : [])]
  );
}

export function getScheduleHolidaysApiErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage;
  }

  return fallbackMessage;
}

export function toCreateScheduleHolidayRequest(
  formState: ScheduleHolidayFormState
): CreateScheduleHolidayRequest {
  return {
    date: normalizeScheduleHolidayDate(formState.date),
    name: formState.name.trim(),
    isActive: formState.isActive,
  };
}

export function toUpdateScheduleHolidayRequest(
  formState: ScheduleHolidayFormState
): UpdateScheduleHolidayRequest {
  if (formState.id === null) {
    throw new Error("Schedule holiday id is required.");
  }

  return {
    id: formState.id,
    ...toCreateScheduleHolidayRequest(formState),
  };
}

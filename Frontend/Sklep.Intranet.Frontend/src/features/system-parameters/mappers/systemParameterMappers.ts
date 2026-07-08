import type {
  SystemParameter,
  UpdateSystemParameterRequest,
} from "@/features/system-parameters/types/systemParameter";
import {
  SystemParameterKeys,
  SystemParameterValueType,
} from "@/features/system-parameters/types/systemParameter";
import type { SystemParameterFormState } from "@/features/system-parameters/types/systemParameterForm";
import { createValidationResult } from "@/utils/validation";

export function toSystemParameterFormState(
  parameter: SystemParameter
): SystemParameterFormState {
  return {
    id: parameter.id,
    key: parameter.key,
    name: parameter.name,
    description: parameter.description,
    value: parameter.value,
    valueType: parameter.valueType,
    isEditable: parameter.isEditable,
  };
}

export function getSystemParameterValidationResult(formState: SystemParameterFormState) {
  const value = formState.value.trim();
  let valueError: string | null = null;

  if (!value) {
    valueError = "Uzupelnij wartosc parametru.";
  } else if (formState.valueType === SystemParameterValueType.integer) {
    const parsed = Number(value);
    if (!Number.isInteger(parsed)) {
      valueError = "Podaj liczbe calkowita.";
    } else if (formState.key === SystemParameterKeys.defaultCourseCapacity && parsed <= 0) {
      valueError = "Domyslny limit miejsc musi byc wiekszy od 0.";
    } else if (formState.key === SystemParameterKeys.scheduleGridHourStart && (parsed < 0 || parsed > 23)) {
      valueError = "Poczatek osi godzin musi byc liczba od 0 do 23.";
    } else if (formState.key === SystemParameterKeys.scheduleGridHourEnd && (parsed < 1 || parsed > 24)) {
      valueError = "Koniec osi godzin musi byc liczba od 1 do 24.";
    } else if (formState.key === SystemParameterKeys.lessonHourMinutes && (parsed < 15 || parsed > 120)) {
      valueError = "Minuty godziny dydaktycznej musza byc liczba od 15 do 120.";
    }
  } else if (formState.valueType === SystemParameterValueType.decimal) {
    const parsed = Number(value.replace(",", "."));
    if (Number.isNaN(parsed)) {
      valueError = "Podaj poprawna liczbe.";
    }
  } else if (formState.valueType === SystemParameterValueType.boolean) {
    if (value.toLowerCase() !== "true" && value.toLowerCase() !== "false") {
      valueError = "Podaj true albo false.";
    }
  } else if (formState.valueType === SystemParameterValueType.dateTime) {
    if (Number.isNaN(Date.parse(value))) {
      valueError = "Podaj poprawna date.";
    }
  }

  return createValidationResult(
    [["value", valueError]],
    valueError ? ["Wartosc"] : []
  );
}

export function toUpdateSystemParameterRequest(
  formState: SystemParameterFormState
): UpdateSystemParameterRequest {
  if (formState.id === null) {
    throw new Error("System parameter id is required.");
  }

  return {
    id: formState.id,
    value: formState.value.trim(),
  };
}

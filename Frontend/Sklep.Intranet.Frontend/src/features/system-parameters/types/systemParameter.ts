export const SystemParameterValueType = {
  text: 0,
  integer: 1,
  decimal: 2,
  boolean: 3,
  dateTime: 4,
} as const;

export type SystemParameterValueType =
  (typeof SystemParameterValueType)[keyof typeof SystemParameterValueType];

export const SystemParameterKeys = {
  defaultCourseCapacity: "DefaultCourseCapacity",
  scheduleGridHourStart: "ScheduleGridHourStart",
  scheduleGridHourEnd: "ScheduleGridHourEnd",
  lessonHourMinutes: "LessonHourMinutes",
} as const;

export interface SystemParameter {
  id: number;
  key: string;
  name: string;
  description: string;
  value: string;
  valueType: SystemParameterValueType;
  isEditable: boolean;
}

export interface UpdateSystemParameterRequest {
  id: number;
  value: string;
}

export function getSystemParameterValueTypeLabel(valueType: SystemParameterValueType) {
  switch (valueType) {
    case SystemParameterValueType.integer:
      return "Liczba calkowita";
    case SystemParameterValueType.decimal:
      return "Liczba dziesietna";
    case SystemParameterValueType.boolean:
      return "Tak/Nie";
    case SystemParameterValueType.dateTime:
      return "Data i czas";
    case SystemParameterValueType.text:
    default:
      return "Tekst";
  }
}

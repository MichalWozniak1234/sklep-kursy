export interface ScheduleStandardBlock {
  id: number;
  sortOrder: number;
  startMinutes: number;
  endMinutes: number;
  isActive: boolean;
  label: string;
}

export interface CreateScheduleStandardBlockRequest {
  sortOrder: number;
  startMinutes: number;
  endMinutes: number;
  isActive: boolean;
}

export interface UpdateScheduleStandardBlockRequest extends CreateScheduleStandardBlockRequest {
  id: number;
}

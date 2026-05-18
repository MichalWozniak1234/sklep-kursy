export interface ScheduleWeekType {
  id: number;
  name: string;
}

export interface CreateScheduleWeekTypeRequest {
  name: string;
}

export interface UpdateScheduleWeekTypeRequest extends CreateScheduleWeekTypeRequest {
  id: number;
}

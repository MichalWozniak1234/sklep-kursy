export interface ScheduleHoliday {
  id: number;
  date: string;
  name: string;
  isActive: boolean;
}

export interface CreateScheduleHolidayRequest {
  date: string;
  name: string;
  isActive: boolean;
}

export interface UpdateScheduleHolidayRequest extends CreateScheduleHolidayRequest {
  id: number;
}

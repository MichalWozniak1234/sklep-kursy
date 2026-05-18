export interface TimeGrid {
  id: number;
  name: string;
  weekType: string;
  allowedDays: string;
  preferredStartTime: string;
  preferredEndTime: string;
  preferredCourseDeliveryForms: string;
  allowedCourseDeliveryForms: string;
  audienceGroup: string;
  priority: number;
  isActive: boolean;
}

export interface TimeGridCalendarColumnDto {
  date: string;
  dayOfWeek: number;
  label: string;
  rangeId: number;
  rangeName: string;
}

export interface TimeGridEffectiveRulesDto {
  allowedDays: string;
  preferredStartTime: string;
  preferredEndTime: string;
  preferredCourseDeliveryForms: string;
  allowedCourseDeliveryForms: string;
  audienceGroup: string;
  weekType: string;
}

export interface TimeGridCalendarDto {
  timeGridId: number;
  timeGridName: string;
  semesterId: number;
  semesterName: string;
  effectiveRules: TimeGridEffectiveRulesDto;
  columns: TimeGridCalendarColumnDto[];
  message: string;
}

export interface TimeGridSemesterRangeDto {
  id: number;
  timeGridId: number;
  timeGridName: string;
  semesterId: number;
  semesterName: string;
  startDate: string;
  endDate: string;
  name: string;
  priority: number;
  isActive: boolean;
}

export interface CreateTimeGridSemesterRangeRequest {
  timeGridId: number;
  semesterId: number;
  startDate: string;
  endDate: string;
  name?: string | null;
  priority: number;
  isActive: boolean;
}

export interface UpdateTimeGridSemesterRangeRequest extends CreateTimeGridSemesterRangeRequest {
  id: number;
}

export interface CreateTimeGridRequest {
  name: string;
  weekType: string;
  allowedDays: string;
  preferredStartTime: string;
  preferredEndTime: string;
  preferredCourseDeliveryForms: string;
  allowedCourseDeliveryForms: string;
  audienceGroup: string;
  priority: number;
  isActive: boolean;
}

export interface UpdateTimeGridRequest extends CreateTimeGridRequest {
  id: number;
}

export interface TimeGridFormState {
  id: number | null;
  name: string;
  weekType: string;
  allowedDays: string[];
  preferredStartTime: string;
  preferredEndTime: string;
  preferredCourseDeliveryForms: string;
  allowedCourseDeliveryForms: string;
  audienceGroup: string;
  priority: string;
  isActive: boolean;
}

export interface TimeGrid {
  id: number;
  semesterId: number | null;
  semesterName: string;
  parentTimeGridId: number | null;
  parentTimeGridName: string;
  name: string;
  scopeType: string;
  description: string;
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
  includedDates: string;
  name: string;
  priority: number;
  isActive: boolean;
}

export interface CreateTimeGridSemesterRangeRequest {
  timeGridId: number;
  semesterId: number;
  startDate: string;
  endDate: string;
  includedDates?: string;
  name?: string | null;
  priority: number;
  isActive: boolean;
}

export interface CreateTimeGridInitialRangeRequest {
  startDate: string;
  endDate: string;
  includedDates?: string;
  childTimeGridName?: string | null;
  isActive: boolean;
}

export interface UpdateTimeGridSemesterRangeRequest extends CreateTimeGridSemesterRangeRequest {
  id: number;
}

export interface CreateTimeGridRequest {
  semesterId: number;
  parentTimeGridId?: number | null;
  name: string;
  scopeType: string;
  description?: string | null;
  weekType: string;
  allowedDays: string;
  preferredStartTime: string;
  preferredEndTime: string;
  preferredCourseDeliveryForms: string;
  allowedCourseDeliveryForms: string;
  audienceGroup: string;
  priority: number;
  isActive: boolean;
  ranges?: CreateTimeGridInitialRangeRequest[];
}

export interface UpdateTimeGridRequest extends CreateTimeGridRequest {
  id: number;
}

export interface TimeGridFormState {
  id: number | null;
  parentTimeGridId: string;
  name: string;
  scopeType: string;
  description: string;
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

export interface ScheduleMeetingDto {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  courseDeliveryId: number;
  courseDeliveryFormName: string;
  roomId: number;
  roomName: string;
  lecturerId: number;
  lecturerFullName: string;
  deliveryModeId: number;
  deliveryModeName: string;
  timeGridId: number | null;
  timeGridName: string;
  startAt: string;
  endAt: string;
  status: number;
  cancellationReason: string;
  changeReason: string;
  rescheduledFromMeetingId: number | null;
  topic: string;
  notes: string;
}

export interface ScheduleRescheduleSuggestionDto {
  sourceMeetingId: number;
  courseId: number;
  courseDeliveryId: number;
  roomId: number;
  lecturerId: number;
  deliveryModeId: number;
  timeGridId: number | null;
  startAt: string;
  endAt: string;
  message: string;
}

export interface ScheduleGeneratedMeetingDto {
  courseId: number;
  courseCode: string;
  courseTitle: string;
  courseDeliveryId: number;
  courseDeliveryFormName: string;
  roomId: number;
  roomName: string;
  lecturerId: number;
  lecturerFullName: string;
  deliveryModeId: number;
  deliveryModeName: string;
  timeGridId: number | null;
  timeGridName: string;
  startAt: string;
  endAt: string;
}

export interface ScheduleGeneratePreviewResponseDto {
  meetings: ScheduleGeneratedMeetingDto[];
  warnings: ScheduleWarningItemDto[];
  blockingConflicts: ScheduleConflictItemDto[];
}

export interface ScheduleGenerateCoursePreviewRequest {
  semesterId: number;
  allowSmallerRooms: boolean;
  useCurrentMeetings: boolean;
  preferredCourseDeliveryId?: number | null;
  currentMeetings: ScheduleMeetingSaveItemDto[];
}

export interface ScheduleWeekResponseDto {
  weekStartUtc: string;
  weekEndUtc: string;
  meetings: ScheduleMeetingDto[];
  truncated?: boolean;
  totalCount?: number;
}

export interface ScheduleRangeResponseDto {
  dateFromUtc: string;
  dateToUtc: string;
  meetings: ScheduleMeetingDto[];
  truncated?: boolean;
  totalCount?: number;
}

export interface ScheduleExportRequest {
  semesterId: number;
  semesterName: string;
  dateFromUtc: string;
  dateToUtc: string;
  gridRangeMode: ScheduleGridRangeMode;
  viewMode: ScheduleMode;
  courseIds: number[];
  courseGroupIds: number[];
  studentGroupIds: number[];
  studentProfileIds: number[];
  lecturerIds: number[];
  roomIds: number[];
  statuses: number[];
  timeGridIds: number[];
  deliveryModeId: number | null;
  filterSummary: string[];
}

export interface ScheduleExportFile {
  blob: Blob;
  fileName: string;
}

/** Tryb osi kolumn widoku siatki (dokument V2). */
export type ScheduleGridRangeMode = "Week" | "TimeGridSemester";

export interface ScheduleGridColumn {
  key: string;
  date: Date;
  label: string;
  rangeName: string | null;
  dayOfWeek: number;
}

export interface ScheduleCourseListItemDto {
  id: number;
  code: string;
  subjectTitle: string;
  semesterId: number;
  semesterName: string;
  deliveryModeId: number | null;
  deliveryModeName: string;
  hasMissingHours: boolean;
}

export interface ScheduleMeetingSaveItemDto {
  id?: number | null;
  courseId: number;
  courseDeliveryId: number;
  roomId: number;
  lecturerId: number;
  deliveryModeId: number;
  timeGridId?: number | null;
  startAt: string;
  endAt: string;
  status: number;
  cancellationReason: string;
  changeReason: string;
  rescheduledFromMeetingId?: number | null;
}

export interface ScheduleSaveRequest {
  semesterId: number;
  allowRoomCapacityOverride: boolean;
  deletedMeetingIds: number[];
  meetings: ScheduleMeetingSaveItemDto[];
}

export interface ScheduleConflictItemDto {
  kind: string;
  message: string;
  meetingIdA?: number | null;
  meetingIdB?: number | null;
}

export interface ScheduleWarningItemDto {
  kind: string;
  message: string;
  meetingId?: number | null;
}

export interface ScheduleValidationResultDto {
  canSave: boolean;
  blockingConflicts: ScheduleConflictItemDto[];
  warnings: ScheduleWarningItemDto[];
}

export interface ScheduleWizardPlannedSlotDto {
  key: string;
  dateKey: string;
  startMinutes: number;
  endMinutes: number;
  roomId: number;
  lecturerId: number;
  courseId: number;
  courseDeliveryId: number;
}

export interface ScheduleWizardBlockSlotDto {
  key: string;
  dateKey: string;
  startMinutes: number;
  endMinutes: number;
  roomId?: number | null;
  lecturerId?: number | null;
}

export interface ScheduleWizardBlockAvailabilityRequest {
  semesterId: number;
  courseId: number;
  courseDeliveryId: number;
  roomId: number;
  lecturerId: number;
  timeGridId?: number | null;
  alreadyPlanned: ScheduleWizardPlannedSlotDto[];
  slots: ScheduleWizardBlockSlotDto[];
}

export interface ScheduleWizardBlockAvailabilityResultDto {
  key: string;
  available: boolean;
  blockingReasons: ScheduleConflictItemDto[];
}

export interface ScheduleWizardBlockAvailabilityResponseDto {
  results: ScheduleWizardBlockAvailabilityResultDto[];
}

export interface WizardBlockAvailabilityState {
  available: boolean;
  blockingReasons: ScheduleConflictItemDto[];
  label: string;
}

export type WizardBlockLockKind = "free" | "prerequisite" | "conflict" | "loading";

export interface WizardBlockLockState {
  kind: WizardBlockLockKind;
  label: string;
  blockingReasons: ScheduleConflictItemDto[];
  detail: string;
}

export type ScheduleMode = "grid" | "list" | "courses" | "time-grids";

export interface ScheduleStandardBlockDto {
  index: number;
  startMinutes: number;
  endMinutes: number;
  label: string;
}

export interface ScheduleSettingsDto {
  lessonHourMinutes: number;
  standardBlockMinutes: number;
  standardBlocks: ScheduleStandardBlockDto[];
}

export function isMainScheduleMode(mode: ScheduleMode): boolean {
  return mode === "grid" || mode === "list";
}

export function isCoursesScheduleMode(mode: ScheduleMode): boolean {
  return mode === "courses";
}

export interface ScheduleDraftRow {
  key: string;
  serverId: number | null;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  courseDeliveryId: number;
  courseDeliveryFormName: string;
  roomId: number;
  roomName: string;
  lecturerId: number;
  lecturerFullName: string;
  deliveryModeId: number;
  deliveryModeName: string;
  timeGridId: number | null;
  timeGridName: string;
  startAt: string;
  endAt: string;
  status: number;
  cancellationReason: string;
  changeReason: string;
  rescheduledFromMeetingId: number | null;
  topic: string;
  notes: string;
}

export interface ScheduleFilterCourseGroupDto {
  id: number;
  courseId: number;
  courseCode: string;
  name: string;
}

export interface ScheduleFilterStudentGroupDto {
  id: number;
  code: string;
  name: string;
}

export interface ScheduleFilterOptionsDto {
  courseGroups: ScheduleFilterCourseGroupDto[];
  studentGroups: ScheduleFilterStudentGroupDto[];
}

export interface ScheduleStudentFilterOption {
  id: number;
  studentNumber: string;
  fullName: string;
}

export interface ScheduleFilterOption {
  id: number;
  label: string;
}

export interface ScheduleRoomOccupancyDto {
  meetingId: number;
  roomId: number;
  startAt: string;
  endAt: string;
  status: number;
}

export interface ScheduleCourseDeliveryLecturerContextDto {
  lecturerId: number;
  lecturerFullName: string;
  sortOrder: number;
}

export interface ScheduleCourseDeliveryContextDto {
  courseDeliveryId: number;
  formName: string;
  durationMinutes: number;
  requiresComputerRoom: boolean;
  lecturers: ScheduleCourseDeliveryLecturerContextDto[];
}

export interface ScheduleCourseContextDto {
  courseId: number;
  courseCode: string;
  courseTitle: string;
  semesterId: number;
  courseStartDate: string;
  courseEndDate: string;
  defaultDeliveryModeId: number | null;
  defaultDeliveryModeName: string;
  deliveries: ScheduleCourseDeliveryContextDto[];
}

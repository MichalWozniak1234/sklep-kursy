import { isAxiosError } from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { courseGroupApi } from "@/features/course-groups/api/courseGroupApi";
import type { CourseGroupListItem } from "@/features/course-groups/types/courseGroup";
import { courseApi } from "@/features/courses/api/courseApi";
import type { CourseDelivery } from "@/features/courses/types/course";
import { scheduleApi } from "@/features/schedule/api/scheduleApi";
import {
  isCoursesScheduleMode,
  isMainScheduleMode,
  type ScheduleCourseListItemDto,
  type ScheduleDraftRow,
  type ScheduleExportRequest,
  type ScheduleGeneratedMeetingDto,
  type ScheduleGeneratePreviewResponseDto,
  type ScheduleGridColumn,
  type ScheduleGridRangeMode,
  type ScheduleMeetingDto,
  type ScheduleMode,
  type ScheduleSettingsDto,
  type ScheduleValidationResultDto,
  type ScheduleWeekResponseDto,
} from "@/features/schedule/types/schedule";
import {
  buildScheduleSaveRequest,
  isRowModified,
  meetingDtoToDraftRow,
  scheduleDraftRowToSaveItem,
  STATUS_CANCELLED,
  STATUS_RESCHEDULED,
  STATUS_SCHEDULED,
  isMeetingCountedForPlannedDuration,
  validateBeforeSave,
  validateDraftCompleteness,
} from "@/features/schedule/utils/scheduleSaveMapper";
import { filterValidationForCourse } from "@/features/schedule/utils/scheduleValidationFilter";
import {
  getDefaultViewRangeForSemester,
  getFullSemesterViewRange,
  normalizeViewRange,
  shiftViewRange,
} from "@/features/schedule/utils/scheduleDateRange";
import { addDaysUtc, startOfLocalWeekMonday } from "@/features/schedule/utils/weekStart";
import { deliveryModeApi } from "@/features/delivery-modes/api/deliveryModeApi";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import type { LecturerListItem } from "@/features/lecturers/types/lecturer";
import { roomApi } from "@/features/rooms/api/roomApi";
import type { Room } from "@/features/rooms/types/room";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { studentApi } from "@/features/students/api/studentApi";
import type { StudentPickerItem } from "@/features/students/types/student";
import { timeGridApi } from "@/features/time-grids/api/timeGridApi";
import type { TimeGrid, TimeGridCalendarDto } from "@/features/time-grids/types/timeGrid";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import {
  buildDateRangeGridColumns,
  mapTimeGridCalendarToGridColumns,
} from "@/features/schedule/utils/scheduleGridColumns";
import {
  buildSyntheticMergedCalendarPayload,
  dedupeMeetingsById,
  mergeCalendarColumns,
} from "@/features/schedule/utils/mergeTimeGridCalendars";
import {
  buildScheduleGridAxis,
  getDefaultScheduleGridHours,
  parseScheduleGridHour,
} from "@/features/schedule/utils/scheduleGridConfig";
import {
  getDefaultSemesterId,
} from "@/features/schedule/utils/scheduleSemesterDefaults";
import { DEFAULT_STANDARD_BLOCKS } from "@/features/schedule/utils/scheduleBlockHours";
import { systemParameterApi } from "@/features/system-parameters/api/systemParameterApi";
import { SystemParameterKeys } from "@/features/system-parameters/types/systemParameter";
import { useSortableList } from "@/hooks/useSortableList";
import { computeDeliveryHoursProgress } from "@/features/schedule/utils/scheduleTimeGridWizardPlan";
import { setLessonHourMinutes } from "@/utils/lessonHours";

const DEFAULT_SCHEDULE_SETTINGS: ScheduleSettingsDto = {
  lessonHourMinutes: 45,
  standardBlockMinutes: 135,
  standardBlocks: DEFAULT_STANDARD_BLOCKS,
};

export type ScheduleCourseSortKey = "id" | "code" | "subjectTitle" | "deliveryModeName";

const scheduleSemesterStorageKey = "schedule.selectedSemesterId";
const DISCARD_CHANGES_PROMPT = "Odrzucic niezapisane zmiany?";

const scheduleCourseSortComparators: Record<
  ScheduleCourseSortKey,
  (left: ScheduleCourseListItemDto, right: ScheduleCourseListItemDto) => number
> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  subjectTitle: (left, right) => left.subjectTitle.localeCompare(right.subjectTitle),
  deliveryModeName: (left, right) => left.deliveryModeName.localeCompare(right.deliveryModeName),
};

function readStoredScheduleSemesterId(): string {
  try {
    return window.localStorage.getItem(scheduleSemesterStorageKey) ?? "";
  } catch {
    return "";
  }
}

function storeScheduleSemesterId(value: string) {
  try {
    if (value) {
      window.localStorage.setItem(scheduleSemesterStorageKey, value);
    } else {
      window.localStorage.removeItem(scheduleSemesterStorageKey);
    }
  } catch {
    // Brak dostepu do localStorage nie powinien blokowac pracy harmonogramu.
  }
}

function cloneBaseline(meetings: ScheduleMeetingDto[]): Map<number, ScheduleMeetingDto> {
  return new Map(meetings.map((m) => [m.id, { ...m }]));
}

function meetingDtoToClientDraftRow(m: ScheduleMeetingDto, index: number): ScheduleDraftRow {
  return meetingDtoToDraftRow(m, `meeting-${m.id}-${index}`);
}

function generatedMeetingToDraftRow(
  meeting: ScheduleGeneratedMeetingDto,
  key: string
): ScheduleDraftRow {
  return {
    key,
    serverId: null,
    courseId: meeting.courseId,
    courseCode: meeting.courseCode,
    courseTitle: meeting.courseTitle,
    courseDeliveryId: meeting.courseDeliveryId,
    courseDeliveryFormName: meeting.courseDeliveryFormName,
    roomId: meeting.roomId,
    roomName: meeting.roomName,
    lecturerId: meeting.lecturerId,
    lecturerFullName: meeting.lecturerFullName,
    deliveryModeId: meeting.deliveryModeId,
    deliveryModeName: meeting.deliveryModeName,
    timeGridId: meeting.timeGridId ?? null,
    timeGridName: meeting.timeGridName ?? "",
    startAt: meeting.startAt,
    endAt: meeting.endAt,
    status: STATUS_SCHEDULED,
    cancellationReason: "",
    changeReason: "",
    rescheduledFromMeetingId: null,
    topic: "",
    notes: "",
  };
}

function blankMeetingToDraftRow(
  key: string,
  course: ScheduleCourseListItemDto,
  start: Date,
  rooms: Room[],
  lecturers: LecturerListItem[],
  deliveryModes: DeliveryMode[]
): ScheduleDraftRow {
  const end = new Date(start.getTime() + 135 * 60 * 1000);
  const defaultRoom = rooms[0]?.id ?? 0;
  const defaultLecturer = lecturers[0]?.id ?? 0;
  const defaultDm = deliveryModes[0]?.id ?? 0;

  return {
    key,
    serverId: null,
    courseId: course.id,
    courseCode: course.code,
    courseTitle: course.subjectTitle,
    courseDeliveryId: 0,
    courseDeliveryFormName: "",
    roomId: defaultRoom,
    roomName: rooms.find((r) => r.id === defaultRoom)?.name ?? "",
    lecturerId: defaultLecturer,
    lecturerFullName: lecturers.find((l) => l.id === defaultLecturer)?.fullName ?? "",
    deliveryModeId: defaultDm,
    deliveryModeName: deliveryModes.find((d) => d.id === defaultDm)?.name ?? "",
    timeGridId: null,
    timeGridName: "",
    startAt: toLocalDateTimeString(start),
    endAt: toLocalDateTimeString(end),
    status: STATUS_SCHEDULED,
    cancellationReason: "",
    changeReason: "",
    rescheduledFromMeetingId: null,
    topic: "",
    notes: "",
  };
}

function getCurrentCoursePlanRows(
  rows: ScheduleDraftRow[],
  courseId: number,
  excludedRowKey?: string
) {
  return rows
    .filter((row) => row.courseId === courseId)
    .filter((row) => row.key !== excludedRowKey)
    .filter((row) => row.status !== STATUS_CANCELLED && row.status !== STATUS_RESCHEDULED)
    .filter(
      (row) =>
        row.courseDeliveryId > 0 &&
        row.roomId > 0 &&
        row.lecturerId > 0 &&
        row.deliveryModeId > 0
    )
    .map(scheduleDraftRowToSaveItem);
}

function validationFromGenerateResult(result: ScheduleGeneratePreviewResponseDto) {
  return {
    canSave: result.blockingConflicts.length === 0,
    blockingConflicts: result.blockingConflicts,
    warnings: result.warnings,
  };
}

function buildCourseMeetingIdSet(meetings: ScheduleMeetingDto[]): Set<number> {
  return new Set(meetings.map((meeting) => meeting.id));
}

function buildCourseMeetingIdSetFromRows(rows: ScheduleDraftRow[], courseId: number): Set<number> {
  const meetingIds = rows
    .filter((row) => row.courseId === courseId && row.serverId != null)
    .map((row) => row.serverId as number);
  return new Set(meetingIds);
}

function resolveCourseValidation(
  validation: ScheduleValidationResultDto,
  courseMeetingIds: Set<number>,
  courseCode?: string
): ScheduleValidationResultDto {
  return filterValidationForCourse(validation, courseMeetingIds, courseCode);
}

function expandTimeGridIdsWithDescendants(selectedIds: number[], timeGrids: TimeGrid[]): number[] {
  const selected = selectedIds.filter(Number.isFinite);
  if (selected.length === 0) {
    return [];
  }

  const expanded = new Set(selected);
  let changed = true;
  while (changed) {
    changed = false;
    for (const grid of timeGrids) {
      if (
        grid.parentTimeGridId !== null &&
        expanded.has(grid.parentTimeGridId) &&
        !expanded.has(grid.id)
      ) {
        expanded.add(grid.id);
        changed = true;
      }
    }
  }

  return [...expanded];
}

function toNumberList(values: string[]): number[] {
  return values.map(Number).filter(Number.isFinite);
}

function joinSelectedLabels<T>(
  selectedIds: string[],
  items: T[],
  getId: (item: T) => number,
  getLabel: (item: T) => string
): string {
  const selected = new Set(toNumberList(selectedIds));
  if (selected.size === 0) {
    return "";
  }

  return items
    .filter((item) => selected.has(getId(item)))
    .map(getLabel)
    .join(", ");
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export function useSchedulePage() {
  const [mode, setModeState] = useState<ScheduleMode>("grid");
  const [semesterId, setSemesterIdState] = useState(() => readStoredScheduleSemesterId());
  const [viewRange, setViewRangeState] = useState(() => {
    const from = startOfLocalWeekMonday();
    return normalizeViewRange(from, addDaysUtc(from, 6));
  });
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);

  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [courseList, setCourseList] = useState<ScheduleCourseListItemDto[]>([]);
  const [courseGroups, setCourseGroups] = useState<CourseGroupListItem[]>([]);
  const [studentGroups, setStudentGroups] = useState<StudentGroupListItem[]>([]);
  const [students, setStudents] = useState<StudentPickerItem[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [lecturers, setLecturers] = useState<LecturerListItem[]>([]);
  const [deliveryModes, setDeliveryModes] = useState<DeliveryMode[]>([]);
  const [timeGrids, setTimeGrids] = useState<TimeGrid[]>([]);
  const [scheduleGridHours, setScheduleGridHours] = useState(getDefaultScheduleGridHours);
  const [scheduleSettings, setScheduleSettings] =
    useState<ScheduleSettingsDto>(DEFAULT_SCHEDULE_SETTINGS);

  const [weekData, setWeekData] = useState<ScheduleWeekResponseDto | null>(null);
  const [semesterGridState, setSemesterGridState] = useState<{
    calendar: TimeGridCalendarDto;
    meetings: ScheduleMeetingDto[];
  } | null>(null);
  const [courseMeetings, setCourseMeetings] = useState<ScheduleMeetingDto[] | null>(null);
  const [courseDeliveryOptions, setCourseDeliveryOptions] = useState<CourseDelivery[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isCourseListLoading, setIsCourseListLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [filterCourseIds, setFilterCourseIds] = useState<string[]>([]);
  const [filterCourseGroupIds, setFilterCourseGroupIds] = useState<string[]>([]);
  const [filterStudentGroupIds, setFilterStudentGroupIds] = useState<string[]>([]);
  const [filterStudentProfileIds, setFilterStudentProfileIds] = useState<string[]>([]);
  const [filterLecturerIds, setFilterLecturerIds] = useState<string[]>([]);
  const [filterRoomIds, setFilterRoomIds] = useState<string[]>([]);
  const [filterStatuses, setFilterStatuses] = useState<string[]>([]);
  const [filterTimeGridIds, setFilterTimeGridIds] = useState<string[]>([]);
  const [filterDeliveryModeId, setFilterDeliveryModeId] = useState("");
  const [courseSearchText, setCourseSearchText] = useState("");
  const [showOnlyUnscheduledCourses, setShowOnlyUnscheduledCourses] = useState(false);
  const [courseMeetingFormFilter, setCourseMeetingFormFilter] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [baselineById, setBaselineById] = useState<Map<number, ScheduleMeetingDto>>(() => new Map());
  const [draftRows, setDraftRows] = useState<ScheduleDraftRow[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [allowRoomCapacityOverride, setAllowRoomCapacityOverride] = useState(false);

  const [validation, setValidation] = useState<ScheduleValidationResultDto | null>(null);

  const tempKeyRef = useRef(1);
  /** Nadpisanie kolejnego zadania anuluje stare requesty tygodnia / siatki (np. szybkie przestawienie filtra siatki). */
  const scheduleLoadSeqRef = useRef(0);
  /** Po zapisie odswiezamy harmonogram recznie; nastepny efekt po wyjsciu z edycji nie powinien czyscic toastu. */
  const skipNextMainScheduleAutoLoadRef = useRef(false);
  /** Zapobiega podwójnemu ustawianiu zakresu dat przy tym samym semestrze (np. odświeżenie listy semestrów). */
  const viewRangeSyncedForSemesterIdRef = useRef<string | null>(null);

  const semesterIdNum = Number(semesterId);
  const hasSemester = Number.isFinite(semesterIdNum) && semesterIdNum > 0;

  const setSemesterIdRaw = useCallback((value: string | ((previous: string) => string)) => {
    setSemesterIdState((previous) => {
      const next = typeof value === "function" ? value(previous) : value;
      storeScheduleSemesterId(next);
      return next;
    });
  }, []);

  const clearMessages = useCallback(() => {
    setErrorMessage("");
    setSuccessMessage("");
  }, []);

  // Reset stanu lokalnej edycji - bez pytania uzytkownika.
  // Uzywane tam, gdzie wczesniej padlo juz pytanie o porzucenie zmian
  // (zmiana trybu, zmiana semestru, po udanym zapisie).
  const discardEdit = useCallback(() => {
    setEditMode(false);
    setDraftRows([]);
    setBaselineById(new Map());
    setDeletedIds([]);
    setAllowRoomCapacityOverride(false);
    setValidation(null);
  }, []);

  // hasPendingChanges sprawdza, czy aktywna edycja ma cokolwiek niezapisanego.
  // Porownuje wiersze z baseline, zeby samo wejscie w tryb edycji
  // (bez modyfikacji) nie wywolywalo dialogu "odrzucic zmiany".
  const hasPendingChanges = useMemo(() => {
    if (!editMode) {
      return false;
    }
    if (deletedIds.length > 0) {
      return true;
    }
    return draftRows.some((row) => {
      if (row.serverId === null) {
        return true;
      }
      const baseline = baselineById.get(row.serverId);
      if (!baseline) {
        return true;
      }
      return isRowModified(baseline, row);
    });
  }, [baselineById, deletedIds, draftRows, editMode]);

  const confirmDiscardChangesIfNeeded = useCallback((): boolean => {
    if (!hasPendingChanges) {
      return true;
    }
    return window.confirm(DISCARD_CHANGES_PROMPT);
  }, [hasPendingChanges]);

  const setMode = useCallback(
    (next: ScheduleMode): boolean => {
      if (next === mode) {
        return true;
      }

      const stayInMainGroup = isMainScheduleMode(mode) && isMainScheduleMode(next);
      if (!stayInMainGroup) {
        if (!confirmDiscardChangesIfNeeded()) {
          return false;
        }
        discardEdit();
      }

      setModeState(next);
      clearMessages();
      return true;
    },
    [clearMessages, confirmDiscardChangesIfNeeded, discardEdit, mode]
  );

  const setSemesterId = useCallback(
    (value: string | ((previous: string) => string)): boolean => {
      const next =
        typeof value === "function" ? value(semesterId) : value;
      if (next === semesterId) {
        return true;
      }
      if (!confirmDiscardChangesIfNeeded()) {
        return false;
      }
      discardEdit();
      setSelectedCourseId(null);
      setFilterCourseIds([]);
      setFilterCourseGroupIds([]);
      setFilterStudentGroupIds([]);
      setFilterStudentProfileIds([]);
      setFilterLecturerIds([]);
      setFilterRoomIds([]);
      setFilterStatuses([]);
      setFilterTimeGridIds([]);
      setFilterDeliveryModeId("");
      setCourseSearchText("");
      setCourseMeetingFormFilter("");
      setSemesterIdRaw(next);
      return true;
    },
    [confirmDiscardChangesIfNeeded, discardEdit, semesterId, setSemesterIdRaw]
  );

  const loadReferenceData = useCallback(async () => {
    const [
      semRes,
      studentGroupRes,
      studentRes,
      roomRes,
      lecRes,
      dmRes,
      timeGridRes,
      gridHourStartRes,
      gridHourEndRes,
      scheduleSettingsRes,
    ] = await Promise.allSettled([
      semesterApi.getAllSemesters(),
      studentGroupApi.getStudentGroupList(),
      studentApi.getStudentPickerItems(),
      roomApi.getAllRooms(),
      lecturerApi.getLecturerList(),
      deliveryModeApi.getAllDeliveryModes(),
      timeGridApi.getAllTimeGrids(hasSemester ? semesterIdNum : null),
      systemParameterApi.getSystemParameterByKey(SystemParameterKeys.scheduleGridHourStart),
      systemParameterApi.getSystemParameterByKey(SystemParameterKeys.scheduleGridHourEnd),
      scheduleApi.getScheduleSettings(),
    ]);

    if (semRes.status === "fulfilled") {
      setSemesters(semRes.value);
    }
    if (studentGroupRes.status === "fulfilled") {
      setStudentGroups(studentGroupRes.value.filter((group) => group.isActive));
    }
    if (studentRes.status === "fulfilled") {
      setStudents(studentRes.value);
    }
    if (roomRes.status === "fulfilled") {
      setRooms(roomRes.value.filter((r) => r.isActive));
    }
    if (lecRes.status === "fulfilled") {
      setLecturers(lecRes.value);
    }
    if (dmRes.status === "fulfilled") {
      setDeliveryModes(dmRes.value);
    }
    if (timeGridRes.status === "fulfilled") {
      setTimeGrids(timeGridRes.value.filter((grid) => grid.isActive));
    }

    const defaults = getDefaultScheduleGridHours();
    let hourStart = defaults.hourStart;
    let hourEnd = defaults.hourEnd;
    if (gridHourStartRes.status === "fulfilled") {
      hourStart = parseScheduleGridHour(gridHourStartRes.value.value, hourStart);
    }
    if (gridHourEndRes.status === "fulfilled") {
      hourEnd = parseScheduleGridHour(gridHourEndRes.value.value, hourEnd);
    }
    setScheduleGridHours({ hourStart, hourEnd });

    if (scheduleSettingsRes.status === "fulfilled") {
      setScheduleSettings(scheduleSettingsRes.value);
      setLessonHourMinutes(scheduleSettingsRes.value.lessonHourMinutes);
    }
  }, [hasSemester, semesterIdNum]);

  useEffect(() => {
    void loadReferenceData();
  }, [loadReferenceData]);

  useEffect(() => {
    setFilterTimeGridIds((current) => {
      const activeIds = new Set(timeGrids.map((grid) => String(grid.id)));
      const next = current.filter((id) => activeIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [timeGrids]);

  useEffect(() => {
    if (semesters.length === 0) {
      return;
    }
    setSemesterIdRaw((prev) => {
      if (prev !== "" && semesters.some((semester) => String(semester.id) === prev)) {
        return prev;
      }

      return getDefaultSemesterId(semesters);
    });
  }, [semesters, setSemesterIdRaw]);

  // Po zmianie semestru: bieżący semestr → tydzień zawierający dziś; inny → pierwszy tydzień tego semestru.
  useEffect(() => {
    if (!hasSemester || semesters.length === 0) {
      return;
    }

    const sem = semesters.find((s) => String(s.id) === semesterId);
    if (!sem) {
      return;
    }

    if (viewRangeSyncedForSemesterIdRef.current === semesterId) {
      return;
    }

    viewRangeSyncedForSemesterIdRef.current = semesterId;
    setViewRangeState(getDefaultViewRangeForSemester(sem));
  }, [hasSemester, semesterId, semesters]);

  const setViewRange = useCallback((from: Date, to: Date) => {
    setViewRangeState(normalizeViewRange(from, to));
  }, []);

  const loadCourseList = useCallback(async () => {
    if (!hasSemester) {
      return;
    }

    setIsCourseListLoading(true);
    clearMessages();
    try {
      const list = await scheduleApi.getCoursesForSemester(semesterIdNum);
      const groups = await courseGroupApi.getCourseGroupList();
      const semesterCourseIds = new Set(list.map((course) => course.id));
      setCourseList(list);
      setCourseGroups(
        groups
          .filter((group) => group.isActive)
          .filter((group) => semesterCourseIds.has(group.courseId))
      );
    } catch {
      setErrorMessage("Nie udalo sie pobrac listy kursow.");
      setCourseGroups([]);
    } finally {
      setIsCourseListLoading(false);
    }
  }, [clearMessages, hasSemester, semesterIdNum]);

  const buildWeekQueryFilters = useCallback(() => {
    const courseIds = filterCourseIds.map(Number).filter(Number.isFinite);
    const courseGroupIds = filterCourseGroupIds.map(Number).filter(Number.isFinite);
    const studentGroupIds = filterStudentGroupIds.map(Number).filter(Number.isFinite);
    const studentProfileIds = filterStudentProfileIds.map(Number).filter(Number.isFinite);
    const lecturerIds = filterLecturerIds.map(Number).filter(Number.isFinite);
    const roomIds = filterRoomIds.map(Number).filter(Number.isFinite);
    const statuses = filterStatuses.map(Number).filter(Number.isFinite);
    const timeGridIds = filterTimeGridIds.map(Number).filter(Number.isFinite);
    return {
      courseIds,
      courseGroupIds,
      studentGroupIds,
      studentProfileIds,
      lecturerIds,
      roomIds,
      statuses,
      timeGridIds,
    };
  }, [
    filterCourseGroupIds,
    filterCourseIds,
    filterStudentGroupIds,
    filterStudentProfileIds,
    filterLecturerIds,
    filterRoomIds,
    filterStatuses,
    filterTimeGridIds,
  ]);

  const loadViewRange = useCallback(async () => {
    if (!hasSemester) {
      return;
    }

    const seq = ++scheduleLoadSeqRef.current;
    setIsLoading(true);
    clearMessages();

    try {
      const f = buildWeekQueryFilters();
      const dateFromUtc = new Date(
        viewRange.from.getFullYear(),
        viewRange.from.getMonth(),
        viewRange.from.getDate(),
        0,
        0,
        0,
        0
      );
      const dateToUtc = addDaysUtc(viewRange.to, 1);
      const data = await scheduleApi.getRangeMeetings({
        semesterId: semesterIdNum,
        dateFromUtc: toLocalDateTimeString(dateFromUtc),
        dateToUtc: toLocalDateTimeString(dateToUtc),
        ...f,
      });

      if (seq !== scheduleLoadSeqRef.current) {
        return;
      }

      setWeekData({
        weekStartUtc: toLocalDateTimeString(dateFromUtc),
        weekEndUtc: toLocalDateTimeString(dateToUtc),
        meetings: data.meetings,
      });
      setSemesterGridState(null);
    } catch {
      if (seq !== scheduleLoadSeqRef.current) {
        return;
      }
      setErrorMessage("Nie udalo sie pobrac harmonogramu dla wybranego zakresu dat.");
      setWeekData(null);
    } finally {
      setIsLoading(false);
    }
  }, [
    buildWeekQueryFilters,
    clearMessages,
    hasSemester,
    semesterIdNum,
    viewRange.from,
    viewRange.to,
  ]);

  const loadSemesterGrid = useCallback(async () => {
    if (!hasSemester || filterTimeGridIds.length < 1) {
      return;
    }

    const timeGridIds = filterTimeGridIds.map(Number).filter(Number.isFinite);
    if (!timeGridIds.length) {
      return;
    }

    const seq = ++scheduleLoadSeqRef.current;
    setIsLoading(true);
    clearMessages();

    try {
      const calendars = await Promise.all(
        timeGridIds.map((id) => timeGridApi.getTimeGridCalendar(id, semesterIdNum))
      );

      const mergedColumns = mergeCalendarColumns(calendars);
      if (!mergedColumns.length) {
        const primary = calendars[0]!;
        if (seq !== scheduleLoadSeqRef.current) {
          return;
        }
        setWeekData(null);
        setSemesterGridState({
          calendar: {
            timeGridId: primary.timeGridId,
            timeGridName: primary.timeGridName,
            semesterId: primary.semesterId,
            semesterName: primary.semesterName,
            effectiveRules: primary.effectiveRules,
            columns: mergedColumns,
            message: primary.message ?? "",
          },
          meetings: [],
        });
        return;
      }

      const mappedCols = mapTimeGridCalendarToGridColumns(mergedColumns);
      const first = mappedCols[0]!.date;
      const last = mappedCols[mappedCols.length - 1]!.date;
      const dateFromUtc = new Date(first.getFullYear(), first.getMonth(), first.getDate(), 0, 0, 0, 0);
      const dateToUtc = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1, 0, 0, 0, 0);

      const rangeData = await scheduleApi.getRangeMeetings({
        semesterId: semesterIdNum,
        dateFromUtc: toLocalDateTimeString(dateFromUtc),
        dateToUtc: toLocalDateTimeString(dateToUtc),
      });

      if (seq !== scheduleLoadSeqRef.current) {
        return;
      }

      const mergedMeetings = dedupeMeetingsById(rangeData.meetings);

      const calendarMerged = buildSyntheticMergedCalendarPayload(calendars, mergedColumns);

      setWeekData(null);
      setSemesterGridState({ calendar: { ...calendarMerged }, meetings: mergedMeetings });
    } catch {
      if (seq !== scheduleLoadSeqRef.current) {
        return;
      }
      setErrorMessage("Nie udalo sie pobrac widoku siatki semestralnej.");
      setSemesterGridState(null);
    } finally {
      setIsLoading(false);
    }
  }, [clearMessages, filterTimeGridIds, hasSemester, semesterIdNum]);

  const refreshMainSchedule = useCallback(async () => {
    if (!hasSemester || !isMainScheduleMode(mode)) {
      return;
    }

    if (filterTimeGridIds.length >= 1) {
      await loadSemesterGrid();
    } else {
      await loadViewRange();
    }
  }, [filterTimeGridIds, hasSemester, loadSemesterGrid, loadViewRange, mode]);

  const loadCourseMeetings = useCallback(async (): Promise<ScheduleMeetingDto[] | null> => {
    if (!selectedCourseId) {
      return null;
    }

    setIsLoading(true);
    clearMessages();
    try {
      const list = await scheduleApi.getMeetingsForCourse(selectedCourseId);
      setCourseMeetings(list);
      return list;
    } catch {
      setErrorMessage("Nie udalo sie pobrac spotkan kursu.");
      setCourseMeetings(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [clearMessages, selectedCourseId]);

  // Reaktywne ladowanie listy kursow semestru - zawsze potrzebne
  // (filtr kursow w trybie Siatka/Lista oraz lista wyboru w trybie Kursy).
  useEffect(() => {
    if (!hasSemester) {
      setCourseList([]);
      setCourseGroups([]);
      return;
    }
    void loadCourseList();
  }, [hasSemester, loadCourseList]);

  // Reaktywne ladowanie tygodnia - tylko bez wybranej siatki (zarowno Siatka, jak i Lista wtedy widok tygodnia).
  useEffect(() => {
    if (!isMainScheduleMode(mode) || !hasSemester || editMode) {
      return;
    }

    if (filterTimeGridIds.length >= 1) {
      return;
    }

    if (skipNextMainScheduleAutoLoadRef.current) {
      skipNextMainScheduleAutoLoadRef.current = false;
      return;
    }

    void loadViewRange();
  }, [editMode, filterTimeGridIds.length, hasSemester, loadViewRange, mode, viewRange.from, viewRange.to]);

  // Widok semestralnej siatki dla Siatki i Listy — ta sama lista spotkan co w scalonym kalendarzu.
  useEffect(() => {
    if (!isMainScheduleMode(mode) || !hasSemester || editMode) {
      return;
    }

    if (filterTimeGridIds.length < 1) {
      return;
    }

    if (skipNextMainScheduleAutoLoadRef.current) {
      skipNextMainScheduleAutoLoadRef.current = false;
      return;
    }

    void loadSemesterGrid();
  }, [
    editMode,
    filterTimeGridIds,
    hasSemester,
    loadSemesterGrid,
    mode,
    semesterIdNum,
  ]);

  // Po wyjsciu z trybu Siatka/Lista czyscimy dane tygodnia,
  // zeby przy powrocie zaladowac swieze dane.
  useEffect(() => {
    if (!isMainScheduleMode(mode)) {
      setWeekData(null);
      setSemesterGridState(null);
    }
  }, [mode]);

  // Reset wybranego kursu po wyjsciu z trybu Kursy.
  useEffect(() => {
    if (!isCoursesScheduleMode(mode)) {
      setSelectedCourseId(null);
      setCourseMeetings(null);
    }
  }, [mode]);

  // Form realizacji wybranego kursu (do filtra w trybie Kursy
  // oraz do liczenia brakujacych godzin).
  useEffect(() => {
    if (!isCoursesScheduleMode(mode) || !selectedCourseId) {
      setCourseDeliveryOptions([]);
      setCourseMeetingFormFilter("");
      return;
    }

    let cancelled = false;
    void courseApi
      .getCourseFormById(selectedCourseId)
      .then((course) => {
        if (!cancelled) {
          setCourseDeliveryOptions(course.deliveries);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCourseDeliveryOptions([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [mode, selectedCourseId]);

  // Jezeli wybrany filtr formy realizacji nie pasuje do nowej listy form, czyscimy go.
  useEffect(() => {
    if (
      courseMeetingFormFilter &&
      !courseDeliveryOptions.some((delivery) => String(delivery.id) === courseMeetingFormFilter)
    ) {
      setCourseMeetingFormFilter("");
    }
  }, [courseDeliveryOptions, courseMeetingFormFilter]);

  const selectCourseForDetail = useCallback(
    async (courseId: number) => {
      if (!confirmDiscardChangesIfNeeded()) {
        return;
      }

      discardEdit();
      setSelectedCourseId(courseId);
      clearMessages();
      setIsLoading(true);
      try {
        const list = await scheduleApi.getMeetingsForCourse(courseId);
        setCourseMeetings(list);
      } catch {
        setErrorMessage("Nie udalo sie pobrac spotkan kursu.");
        setCourseMeetings(null);
      } finally {
        setIsLoading(false);
      }
    },
    [clearMessages, confirmDiscardChangesIfNeeded, discardEdit]
  );

  const gridRangeMode: ScheduleGridRangeMode = useMemo(() => {
    if (filterTimeGridIds.length >= 1 && isMainScheduleMode(mode)) {
      return "TimeGridSemester";
    }
    return "Week";
  }, [filterTimeGridIds, mode]);

  const scheduleGridAxis = useMemo(
    () => buildScheduleGridAxis(scheduleGridHours.hourStart, scheduleGridHours.hourEnd),
    [scheduleGridHours.hourEnd, scheduleGridHours.hourStart]
  );

  const scheduleGridColumns = useMemo((): ScheduleGridColumn[] => {
    if (gridRangeMode === "TimeGridSemester" && semesterGridState?.calendar.columns.length) {
      return mapTimeGridCalendarToGridColumns(semesterGridState.calendar.columns);
    }
    if (gridRangeMode === "TimeGridSemester") {
      return [];
    }
    return buildDateRangeGridColumns(viewRange.from, viewRange.to);
  }, [gridRangeMode, semesterGridState, viewRange.from, viewRange.to]);

  const semesterGridSummary = useMemo(() => {
    if (gridRangeMode !== "TimeGridSemester" || !semesterGridState) {
      return null;
    }
    const columnCount = semesterGridState.calendar.columns?.length ?? 0;
    return {
      semesterName: semesterGridState.calendar.semesterName,
      timeGridName: semesterGridState.calendar.timeGridName,
      columnCount,
      message: semesterGridState.calendar.message ?? "",
    };
  }, [gridRangeMode, semesterGridState]);

  const mainScheduleMeetings = useMemo(() => {
    if (!isMainScheduleMode(mode)) {
      return [];
    }
    if (gridRangeMode === "TimeGridSemester" && semesterGridState) {
      return semesterGridState.meetings;
    }
    return weekData?.meetings ?? [];
  }, [gridRangeMode, mode, semesterGridState, weekData?.meetings]);

  const startEdit = useCallback(() => {
    const source = isMainScheduleMode(mode)
      ? mainScheduleMeetings
      : isCoursesScheduleMode(mode)
      ? courseMeetings ?? []
      : [];
    setBaselineById(cloneBaseline(source));
    setDraftRows(source.map(meetingDtoToClientDraftRow));
    setDeletedIds([]);
    setAllowRoomCapacityOverride(false);
    setEditMode(true);
    setValidation(null);
    clearMessages();
  }, [clearMessages, courseMeetings, mainScheduleMeetings, mode]);

  const cancelEdit = useCallback(() => {
    if (!confirmDiscardChangesIfNeeded()) {
      return;
    }
    discardEdit();
    clearMessages();
  }, [clearMessages, confirmDiscardChangesIfNeeded, discardEdit]);

  const rowsWithMainFilters = useCallback(
    (rows: ScheduleDraftRow[]) => {
      const courseIdSet = new Set(filterCourseIds.map(Number).filter(Number.isFinite));
      const courseGroupIdSet = new Set(filterCourseGroupIds.map(Number).filter(Number.isFinite));
      const studentGroupIdSet = new Set(filterStudentGroupIds.map(Number).filter(Number.isFinite));
      const studentProfileIdSet = new Set(filterStudentProfileIds.map(Number).filter(Number.isFinite));
      const courseIdsFromGroups = new Set(
        courseGroups
          .filter((group) => courseGroupIdSet.has(group.id))
          .map((group) => group.courseId)
      );
      const courseIdsFromStudentGroups = new Set(
        courseGroups
          .filter((group) =>
            group.studentGroupIds.some((studentGroupId) => studentGroupIdSet.has(studentGroupId))
          )
          .map((group) => group.courseId)
      );
      const courseIdsFromStudents = new Set(
        courseGroups
          .filter((group) =>
            group.studentProfileIds.some((studentProfileId) =>
              studentProfileIdSet.has(studentProfileId)
            )
          )
          .map((group) => group.courseId)
      );
      const lecturerIdSet = new Set(filterLecturerIds.map(Number).filter(Number.isFinite));
      const roomIdSet = new Set(filterRoomIds.map(Number).filter(Number.isFinite));
      const statusSet = new Set(filterStatuses.map(Number).filter(Number.isFinite));
      const selectedTimeGridIds = filterTimeGridIds.map(Number).filter(Number.isFinite);
      const timeGridIdSet = new Set(
        gridRangeMode === "TimeGridSemester"
          ? expandTimeGridIdsWithDescendants(selectedTimeGridIds, timeGrids)
          : selectedTimeGridIds
      );
      const deliveryModeId = filterDeliveryModeId ? Number(filterDeliveryModeId) : null;

      return rows.filter((row) => {
        if (courseIdSet.size > 0 && !courseIdSet.has(row.courseId)) {
          return false;
        }

        if (courseIdsFromGroups.size > 0 && !courseIdsFromGroups.has(row.courseId)) {
          return false;
        }

        if (studentGroupIdSet.size > 0 && !courseIdsFromStudentGroups.has(row.courseId)) {
          return false;
        }

        if (studentProfileIdSet.size > 0 && !courseIdsFromStudents.has(row.courseId)) {
          return false;
        }

        if (lecturerIdSet.size > 0 && !lecturerIdSet.has(row.lecturerId)) {
          return false;
        }

        if (roomIdSet.size > 0 && !roomIdSet.has(row.roomId)) {
          return false;
        }

        if (statusSet.size > 0 && !statusSet.has(row.status)) {
          return false;
        }

        // Tydzień: API przycina po timeGridIds — filtrowanie musi pozostac scisle.
        if (timeGridIdSet.size > 0 && gridRangeMode === "Week") {
          const rowGridId =
            row.timeGridId !== null && row.timeGridId !== undefined
              ? Number(row.timeGridId)
              : NaN;
          if (!Number.isFinite(rowGridId) || !timeGridIdSet.has(rowGridId)) {
            return false;
          }
        }

        // Siatka semestralna: backend zwraca szerszy zakres bez filtru timeGridIds;
        // puste TimeGridId przepuszczamy, zeby pojawily sie rekordy jeszcze bez przypisania siatki.
        if (timeGridIdSet.size > 0 && gridRangeMode !== "Week") {
          const raw = row.timeGridId;
          if (raw !== null && raw !== undefined) {
            const rowGridId = Number(raw);
            if (!Number.isFinite(rowGridId) || !timeGridIdSet.has(rowGridId)) {
              return false;
            }
          }
        }

        if (deliveryModeId !== null && row.deliveryModeId !== deliveryModeId) {
          return false;
        }

        return true;
      });
    },
    [
      courseGroups,
      filterCourseGroupIds,
      filterCourseIds,
      filterDeliveryModeId,
      filterLecturerIds,
      filterRoomIds,
      filterStatuses,
      filterStudentGroupIds,
      filterStudentProfileIds,
      filterTimeGridIds,
      gridRangeMode,
      timeGrids,
    ]
  );

  const rowsWithDeliveryFilter = useCallback(
    (rows: ScheduleDraftRow[]) => {
      if (!filterDeliveryModeId) {
        return rows;
      }

      const id = Number(filterDeliveryModeId);
      return rows.filter((r) => r.deliveryModeId === id);
    },
    [filterDeliveryModeId]
  );

  const mainRowsForDisplay = useMemo(() => {
    if (editMode) {
      return rowsWithMainFilters(draftRows);
    }

    const mapped = mainScheduleMeetings.map(meetingDtoToClientDraftRow);
    return rowsWithMainFilters(mapped);
  }, [editMode, draftRows, mainScheduleMeetings, rowsWithMainFilters]);

  const courseRowsForDisplay = useMemo(() => {
    if (editMode) {
      return rowsWithDeliveryFilter(draftRows);
    }

    const mapped = (courseMeetings ?? []).map(meetingDtoToClientDraftRow);
    return rowsWithDeliveryFilter(mapped);
  }, [editMode, draftRows, courseMeetings, rowsWithDeliveryFilter]);

  const filteredCourseMeetingRows = useMemo(() => {
    if (!courseMeetingFormFilter) {
      return courseRowsForDisplay;
    }

    return courseRowsForDisplay.filter(
      (row) => row.courseDeliveryId === Number(courseMeetingFormFilter)
    );
  }, [courseMeetingFormFilter, courseRowsForDisplay]);

  const selectedCourseCode = useMemo(() => {
    if (!selectedCourseId) {
      return undefined;
    }

    return courseList.find((course) => course.id === selectedCourseId)?.code;
  }, [courseList, selectedCourseId]);

  const courseValidation = useMemo(() => {
    if (!validation || !isCoursesScheduleMode(mode) || !selectedCourseId) {
      return validation;
    }

    const courseMeetingIds = editMode
      ? buildCourseMeetingIdSetFromRows(draftRows, selectedCourseId)
      : buildCourseMeetingIdSet(courseMeetings ?? []);

    return resolveCourseValidation(
      validation,
      courseMeetingIds,
      selectedCourseCode
    );
  }, [
    courseMeetings,
    draftRows,
    editMode,
    mode,
    selectedCourseCode,
    selectedCourseId,
    validation,
  ]);

  const missingDeliveryHours = useMemo(() => {
    const lessonHourMinutes = scheduleSettings.lessonHourMinutes;

    return courseDeliveryOptions.map((delivery) => {
      const plannedMinutes = courseRowsForDisplay
        .filter((row) => isMeetingCountedForPlannedDuration(row.status))
        .filter((row) => row.courseDeliveryId === delivery.id)
        .reduce((sum, row) => {
          const start = new Date(row.startAt).getTime();
          const end = new Date(row.endAt).getTime();
          const minutes = Number.isFinite(start) && Number.isFinite(end)
            ? Math.max(0, Math.round((end - start) / 60000))
            : 0;
          return sum + minutes;
        }, 0);

      const hoursProgress = computeDeliveryHoursProgress(
        delivery.durationMinutes,
        plannedMinutes,
        0,
        lessonHourMinutes
      );

      return {
        id: delivery.id,
        name: delivery.courseDeliveryFormName,
        missingHours: hoursProgress?.remainingHours ?? 0,
      };
    });
  }, [courseDeliveryOptions, courseRowsForDisplay, scheduleSettings.lessonHourMinutes]);

  const totalMissingDeliveryHours = useMemo(
    () => missingDeliveryHours.reduce((sum, item) => sum + item.missingHours, 0),
    [missingDeliveryHours]
  );

  const filterScheduleCourse = useCallback(
    (c: ScheduleCourseListItemDto) => {
      const q = courseSearchText.trim().toLocaleLowerCase("pl-PL");
      const code = (c.code ?? "").toLocaleLowerCase("pl-PL");
      const title = (c.subjectTitle ?? "").toLocaleLowerCase("pl-PL");
      const deliveryMode = (c.deliveryModeName ?? "").toLocaleLowerCase("pl-PL");
      const matchesText = !q || code.includes(q) || title.includes(q) || deliveryMode.includes(q);
      const matchesDeliveryMode =
        !filterDeliveryModeId || c.deliveryModeId === Number(filterDeliveryModeId);
      const matchesUnscheduled = !showOnlyUnscheduledCourses || c.hasMissingHours;
      return matchesText && matchesDeliveryMode && matchesUnscheduled;
    },
    [courseSearchText, filterDeliveryModeId, showOnlyUnscheduledCourses]
  );

  const {
    items: filteredCourseList,
    sortDirection: courseListSortDirection,
    sortKey: courseListSortKey,
    handleSortChange: handleCourseListSortChange,
  } = useSortableList<ScheduleCourseListItemDto, ScheduleCourseSortKey>({
    compareMap: scheduleCourseSortComparators,
    filterItem: filterScheduleCourse,
    initialSortDirection: "desc",
    initialSortKey: "code",
    items: courseList,
    numericKeys: ["id"],
  });

  const applyRowMetaFromLists = useCallback(
    (row: ScheduleDraftRow, patch: Partial<ScheduleDraftRow>): ScheduleDraftRow => {
      let next = { ...row, ...patch };
      if (patch.roomId !== undefined) {
        next = {
          ...next,
          roomName: rooms.find((r) => r.id === patch.roomId)?.name ?? next.roomName,
        };
      }
      if (patch.lecturerId !== undefined) {
        next = {
          ...next,
          lecturerFullName: lecturers.find((l) => l.id === patch.lecturerId)?.fullName ?? "",
        };
      }
      if (patch.deliveryModeId !== undefined) {
        next = {
          ...next,
          deliveryModeName: deliveryModes.find((d) => d.id === patch.deliveryModeId)?.name ?? "",
        };
      }
      return next;
    },
    [deliveryModes, lecturers, rooms]
  );

  // ============================================================
  // Akcje lokalne na draftRows.
  // Zasada Etapu 2: zadna z tych akcji nie zapisuje do bazy.
  // Mutuja wylacznie stan komponentu (draftRows / deletedIds / validation).
  // Wyjatek: akcje korzystajace z generatora (applyDeliveryToRow,
  // suggestDeliveryForDraftRow, generateCoursePreview) wolaja read-only endpoint
  // /schedule/courses/{id}/generate-preview, ktory zwraca propozycje
  // i nie zapisuje danych do bazy.
  // ============================================================

  const updateRow = useCallback(
    (key: string, patch: Partial<ScheduleDraftRow>) => {
      setDraftRows((rows) => {
        let updated = false;

        return rows.map((r) => {
          if (updated) {
            return r;
          }

          if (r.key !== key) {
            return r;
          }

          updated = true;
          const merged = { ...r, ...patch };
          return applyRowMetaFromLists(merged, patch);
        });
      });
      setValidation(null);
      clearMessages();
    },
    [applyRowMetaFromLists, clearMessages]
  );

  const moveRow = useCallback(
    (key: string, startAt: string, endAt: string) => {
      updateRow(key, { startAt, endAt });
      setSuccessMessage("Przesunieto spotkanie. Kliknij Sprawdz konflikty przed zapisem.");
    },
    [updateRow]
  );

  const removeRow = useCallback((key: string) => {
    setDraftRows((rows) => {
      const row = rows.find((r) => r.key === key);
      if (row?.serverId != null) {
        setDeletedIds((ids) => [...ids, row.serverId!]);
      }

      return rows.filter((r) => r.key !== key);
    });
  }, []);

  const rescheduleRowWithSuccessor = useCallback(
    async (key: string): Promise<string | null> => {
      const row = draftRows.find((r) => r.key === key);
      if (!row?.serverId) {
        return null;
      }

      const existingSuccessor = draftRows.find(
        (candidate) =>
          candidate.serverId === null &&
          candidate.rescheduledFromMeetingId === row.serverId
      );

      if (existingSuccessor) {
        setDraftRows((rows) =>
          rows.map((current) =>
            current.key === key
              ? { ...current, status: STATUS_RESCHEDULED, cancellationReason: "" }
              : current
          )
        );
        setValidation(null);
        clearMessages();
        return existingSuccessor.key;
      }

      let startAt = "";
      let endAt = "";
      let roomId = row.roomId;
      let roomName = row.roomName;
      let lecturerId = row.lecturerId;
      let lecturerFullName = row.lecturerFullName;
      let deliveryModeId = row.deliveryModeId;
      let deliveryModeName = row.deliveryModeName;
      let timeGridId = row.timeGridId;
      let timeGridName = row.timeGridName;

      try {
        const suggestion = await scheduleApi.suggestReschedule(row.serverId, semesterIdNum);
        if (suggestion) {
          startAt = suggestion.startAt;
          endAt = suggestion.endAt;
          roomId = suggestion.roomId;
          roomName = rooms.find((r) => r.id === suggestion.roomId)?.name ?? row.roomName;
          lecturerId = suggestion.lecturerId;
          lecturerFullName =
            lecturers.find((l) => l.id === suggestion.lecturerId)?.fullName ?? row.lecturerFullName;
          deliveryModeId = suggestion.deliveryModeId;
          deliveryModeName =
            deliveryModes.find((d) => d.id === suggestion.deliveryModeId)?.name ?? row.deliveryModeName;
          timeGridId = suggestion.timeGridId;
          timeGridName = timeGrids.find((grid) => grid.id === suggestion.timeGridId)?.name ?? row.timeGridName;
        }
      } catch {
        startAt = "";
        endAt = "";
      }

      if (!startAt || !endAt) {
        const successorStart = new Date(row.startAt);
        const successorEnd = new Date(row.endAt);
        successorStart.setDate(successorStart.getDate() + 14);
        successorEnd.setDate(successorEnd.getDate() + 14);
        startAt = toLocalDateTimeString(successorStart);
        endAt = toLocalDateTimeString(successorEnd);
        setErrorMessage(
          "Nie znaleziono bezkolizyjnej sugestii przed okresem egzaminow. Ustaw termin nastepcy recznie."
        );
      } else {
        clearMessages();
      }

      const successorKey = `rescheduled-${row.serverId}-${tempKeyRef.current++}`;
      const successor: ScheduleDraftRow = {
        ...row,
        key: successorKey,
        serverId: null,
        startAt,
        endAt,
        roomId,
        roomName,
        lecturerId,
        lecturerFullName,
        deliveryModeId,
        deliveryModeName,
        timeGridId,
        timeGridName,
        status: STATUS_SCHEDULED,
        cancellationReason: "",
        changeReason: "",
        rescheduledFromMeetingId: row.serverId,
      };

      setDraftRows((rows) => {
        const nextRows: ScheduleDraftRow[] = [];
        for (const current of rows) {
          if (current.key === key) {
            nextRows.push({
              ...current,
              status: STATUS_RESCHEDULED,
              cancellationReason: "",
            });
            nextRows.push(successor);
          } else {
            nextRows.push(current);
          }
        }
        return nextRows;
      });
      setValidation(null);
      return successorKey;
    },
    [clearMessages, deliveryModes, draftRows, lecturers, rooms, semesterIdNum, timeGrids]
  );

  const createNewRowDraft = useCallback(async (): Promise<ScheduleDraftRow | null> => {
    if (!hasSemester) {
      return null;
    }

    const course =
      isCoursesScheduleMode(mode) && selectedCourseId
        ? courseList.find((c) => c.id === selectedCourseId)
        : courseList[0];

    if (!course) {
      setErrorMessage("Brak kursu w semestrze. Dodaj kurs lub wybierz inny semestr.");
      return null;
    }

    if (isCoursesScheduleMode(mode) && selectedCourseId) {
      setIsLoading(true);
      clearMessages();
      try {
        const currentMeetings = getCurrentCoursePlanRows(draftRows, selectedCourseId);
        let result = await scheduleApi.generateCoursePreview(
          selectedCourseId,
          semesterIdNum,
          false,
          currentMeetings
        );
        const capacityConflict = result.blockingConflicts.find(
          (conflict) => conflict.kind === "GeneratorRoomCapacity"
        );

        if (capacityConflict) {
          setIsLoading(false);
          const shouldContinue = window.confirm(capacityConflict.message);
          if (!shouldContinue) {
            setValidation(validationFromGenerateResult(result));
            setErrorMessage("Dodawanie spotkania anulowane.");
            return null;
          }

          setIsLoading(true);
          result = await scheduleApi.generateCoursePreview(
            selectedCourseId,
            semesterIdNum,
            true,
            currentMeetings
          );
          setAllowRoomCapacityOverride(true);
        }

        setValidation(validationFromGenerateResult(result));

        const proposal = result.meetings[0];
        if (!proposal) {
          setErrorMessage(
            result.blockingConflicts.length > 0
              ? "Generator nie znalazl propozycji spotkania. Sprawdz konflikty ponizej."
              : "Generator nie wykryl brakujacego spotkania dla tego kursu."
          );
          return null;
        }

        return generatedMeetingToDraftRow(proposal, `generated-single-${tempKeyRef.current++}`);
      } catch {
        setErrorMessage("Nie udalo sie pobrac propozycji generatora.");
        return null;
      } finally {
        setIsLoading(false);
      }
    }

    const defaultDayBase =
      gridRangeMode === "TimeGridSemester" && scheduleGridColumns.length > 0
        ? scheduleGridColumns[0]!.date
        : viewRange.from;
    const start = new Date(defaultDayBase);
    start.setHours(8, 0, 0, 0);
    return blankMeetingToDraftRow(
      `new-${tempKeyRef.current++}`,
      course,
      start,
      rooms,
      lecturers,
      deliveryModes
    );
  }, [
    clearMessages,
    courseList,
    deliveryModes,
    draftRows,
    gridRangeMode,
    hasSemester,
    lecturers,
    mode,
    rooms,
    scheduleGridColumns,
    selectedCourseId,
    semesterIdNum,
    viewRange.from,
  ]);

  const commitNewRow = useCallback((row: ScheduleDraftRow) => {
    setDraftRows((rows) => [...rows, row]);
    setValidation(null);
    clearMessages();
  }, [clearMessages]);

  const commitNewRows = useCallback((rows: ScheduleDraftRow[]) => {
    if (rows.length === 0) {
      return;
    }
    setDraftRows((prev) => [...prev, ...rows]);
    setValidation(null);
    clearMessages();
  }, [clearMessages]);

  const createWizardDraftKey = useCallback(() => {
    return `timegrid-wizard-${tempKeyRef.current++}`;
  }, []);

  const generateCoursePreview = useCallback(async () => {
    if (!selectedCourseId || !hasSemester) {
      setErrorMessage("Wybierz kurs i semestr.");
      return;
    }

    if (!editMode || !isCoursesScheduleMode(mode)) {
      setErrorMessage("Generator jest dostepny w trybie edycji harmonogramu kursu.");
      return;
    }

    setIsLoading(true);
    clearMessages();
    try {
      const currentMeetings = getCurrentCoursePlanRows(draftRows, selectedCourseId);
      let result = await scheduleApi.generateCoursePreview(
        selectedCourseId,
        semesterIdNum,
        false,
        currentMeetings
      );
      const capacityConflict = result.blockingConflicts.find(
        (conflict) => conflict.kind === "GeneratorRoomCapacity"
      );

      if (capacityConflict) {
        setIsLoading(false);
        const shouldContinue = window.confirm(capacityConflict.message);
        if (!shouldContinue) {
          setValidation({
            canSave: false,
            blockingConflicts: result.blockingConflicts,
            warnings: result.warnings,
          });
          setErrorMessage("Generator anulowany.");
          return;
        }

        setIsLoading(true);
        result = await scheduleApi.generateCoursePreview(
          selectedCourseId,
          semesterIdNum,
          true,
          currentMeetings
        );
        setAllowRoomCapacityOverride(true);
      }

      setValidation({
        canSave: result.blockingConflicts.length === 0,
        blockingConflicts: result.blockingConflicts,
        warnings: result.warnings,
      });

      if (result.meetings.length > 0) {
        setDraftRows((rows) => [
          ...rows,
          ...result.meetings.map((meeting) =>
            generatedMeetingToDraftRow(meeting, `generated-${tempKeyRef.current++}`)
          ),
        ]);
        if (result.blockingConflicts.length > 0) {
          setErrorMessage(
            `Dodano ${result.meetings.length} spotkan. Generator nie znalazl kompletu — sprawdz konflikty ponizej.`
          );
        } else {
          setSuccessMessage(
            `Dodano ${result.meetings.length} spotkan do podgladu. Zapisz, aby utrwalic zmiany.`
          );
        }
      } else if (result.blockingConflicts.length > 0) {
        setErrorMessage("Generator nie znalazl kompletu spotkan. Sprawdz konflikty ponizej.");
      } else {
        setSuccessMessage("Generator nie wykryl brakujacych spotkan dla tego kursu.");
      }
    } catch {
      setErrorMessage("Nie udalo sie wygenerowac podgladu spotkan.");
    } finally {
      setIsLoading(false);
    }
  }, [clearMessages, draftRows, editMode, hasSemester, mode, selectedCourseId, semesterIdNum]);

  const buildRequest = useCallback(() => {
    if (!hasSemester) {
      return null;
    }

    return buildScheduleSaveRequest(
      semesterIdNum,
      baselineById,
      draftRows,
      deletedIds,
      allowRoomCapacityOverride
    );
  }, [
    allowRoomCapacityOverride,
    baselineById,
    deletedIds,
    draftRows,
    hasSemester,
    semesterIdNum,
  ]);

  const buildExportRequest = useCallback((): ScheduleExportRequest | null => {
    if (!hasSemester || !isMainScheduleMode(mode)) {
      return null;
    }

    const rangeFrom =
      gridRangeMode === "TimeGridSemester" && scheduleGridColumns.length > 0
        ? scheduleGridColumns[0]!.date
        : viewRange.from;
    const rangeTo =
      gridRangeMode === "TimeGridSemester" && scheduleGridColumns.length > 0
        ? scheduleGridColumns[scheduleGridColumns.length - 1]!.date
        : viewRange.to;
    const dateFromUtc = new Date(
      rangeFrom.getFullYear(),
      rangeFrom.getMonth(),
      rangeFrom.getDate(),
      0,
      0,
      0,
      0
    );
    const dateToUtc = addDaysUtc(rangeTo, 1);

    const filterSummary = [
      joinSelectedLabels(
        filterCourseIds,
        courseList,
        (course) => course.id,
        (course) => `${course.code} - ${course.subjectTitle}`
      )
        ? `Kurs: ${joinSelectedLabels(
            filterCourseIds,
            courseList,
            (course) => course.id,
            (course) => `${course.code} - ${course.subjectTitle}`
          )}`
        : "",
      joinSelectedLabels(
        filterCourseGroupIds,
        courseGroups,
        (group) => group.id,
        (group) => `${group.courseCode} - ${group.name}`
      )
        ? `Grupa kursu: ${joinSelectedLabels(
            filterCourseGroupIds,
            courseGroups,
            (group) => group.id,
            (group) => `${group.courseCode} - ${group.name}`
          )}`
        : "",
      joinSelectedLabels(
        filterStudentGroupIds,
        studentGroups,
        (group) => group.id,
        (group) => `${group.code} - ${group.name}`
      )
        ? `Grupa studentow: ${joinSelectedLabels(
            filterStudentGroupIds,
            studentGroups,
            (group) => group.id,
            (group) => `${group.code} - ${group.name}`
          )}`
        : "",
      joinSelectedLabels(
        filterStudentProfileIds,
        students,
        (student) => student.id,
        (student) => `${student.studentNumber} - ${student.fullName}`
      )
        ? `Student: ${joinSelectedLabels(
            filterStudentProfileIds,
            students,
            (student) => student.id,
            (student) => `${student.studentNumber} - ${student.fullName}`
          )}`
        : "",
      joinSelectedLabels(
        filterLecturerIds,
        lecturers,
        (lecturer) => lecturer.id,
        (lecturer) => lecturer.fullName
      )
        ? `Prowadzacy: ${joinSelectedLabels(
            filterLecturerIds,
            lecturers,
            (lecturer) => lecturer.id,
            (lecturer) => lecturer.fullName
          )}`
        : "",
      joinSelectedLabels(filterRoomIds, rooms, (room) => room.id, (room) => room.name)
        ? `Sala: ${joinSelectedLabels(filterRoomIds, rooms, (room) => room.id, (room) => room.name)}`
        : "",
      joinSelectedLabels(
        filterTimeGridIds,
        timeGrids,
        (grid) => grid.id,
        (grid) => grid.name
      )
        ? `Siatka: ${joinSelectedLabels(
            filterTimeGridIds,
            timeGrids,
            (grid) => grid.id,
            (grid) => grid.name
          )}`
        : "",
      filterDeliveryModeId
        ? `Tryb realizacji: ${
            deliveryModes.find((mode) => String(mode.id) === filterDeliveryModeId)?.name ??
            filterDeliveryModeId
          }`
        : "",
      filterStatuses.length
        ? `Status: ${filterStatuses
            .map((status) =>
              status === "0"
                ? "Zaplanowane"
                : status === "1"
                ? "Odwolane"
                : status === "2"
                ? "Zakonczone"
                : status === "3"
                ? "Przelozone"
                : status
            )
            .join(", ")}`
        : "",
    ].filter(Boolean);

    return {
      semesterId: semesterIdNum,
      semesterName: semesters.find((semester) => String(semester.id) === semesterId)?.name ?? "",
      dateFromUtc: toLocalDateTimeString(dateFromUtc),
      dateToUtc: toLocalDateTimeString(dateToUtc),
      gridRangeMode,
      viewMode: mode,
      courseIds: toNumberList(filterCourseIds),
      courseGroupIds: toNumberList(filterCourseGroupIds),
      studentGroupIds: toNumberList(filterStudentGroupIds),
      studentProfileIds: toNumberList(filterStudentProfileIds),
      lecturerIds: toNumberList(filterLecturerIds),
      roomIds: toNumberList(filterRoomIds),
      statuses: toNumberList(filterStatuses),
      timeGridIds: toNumberList(filterTimeGridIds),
      deliveryModeId: filterDeliveryModeId ? Number(filterDeliveryModeId) : null,
      filterSummary,
    };
  }, [
    courseGroups,
    courseList,
    deliveryModes,
    filterCourseGroupIds,
    filterCourseIds,
    filterDeliveryModeId,
    filterLecturerIds,
    filterRoomIds,
    filterStatuses,
    filterStudentGroupIds,
    filterStudentProfileIds,
    filterTimeGridIds,
    gridRangeMode,
    hasSemester,
    lecturers,
    mode,
    rooms,
    scheduleGridColumns,
    semesterId,
    semesterIdNum,
    semesters,
    studentGroups,
    students,
    timeGrids,
    viewRange.from,
    viewRange.to,
  ]);

  const exportSchedule = useCallback(
    async (format: "pdf" | "ical") => {
      const request = buildExportRequest();
      if (!request) {
        setErrorMessage("Eksport jest dostepny w trybie Siatka lub Lista po wybraniu semestru.");
        return;
      }

      if (editMode) {
        setErrorMessage("Zapisz albo anuluj edycje przed eksportem harmonogramu.");
        return;
      }

      setIsExporting(true);
      clearMessages();
      try {
        const file =
          format === "pdf"
            ? await scheduleApi.exportPdf(request)
            : await scheduleApi.exportICal(request);
        downloadBlob(file.blob, file.fileName);
        setSuccessMessage(format === "pdf" ? "Wygenerowano plik PDF." : "Wygenerowano plik iCal.");
      } catch {
        setErrorMessage("Nie udalo sie wygenerowac eksportu harmonogramu.");
      } finally {
        setIsExporting(false);
      }
    },
    [buildExportRequest, clearMessages, editMode]
  );

  const exportSchedulePdf = useCallback(() => exportSchedule("pdf"), [exportSchedule]);

  const exportScheduleICal = useCallback(() => exportSchedule("ical"), [exportSchedule]);

  // ============================================================
  // Tylko handlePreview i handleSave rozmawiaja z API w sposob
  // bezposrednio zwiazany z zapisem. handlePreview wola read-only
  // /schedule/conflicts/preview. handleSave wola /schedule/save -
  // jedyne miejsce, ktore zapisuje zmiany draftRows do bazy.
  // ============================================================

  const handlePreview = useCallback(async () => {
    const req = buildRequest();
    if (!req) {
      return;
    }

    const complete = validateDraftCompleteness(draftRows);
    if (complete) {
      setErrorMessage(complete);
      return;
    }

    const msg = validateBeforeSave(baselineById, draftRows);
    if (msg) {
      setErrorMessage(msg);
      return;
    }

    setIsLoading(true);
    clearMessages();
    try {
      const result = await scheduleApi.previewConflicts(req);
      setValidation(result);
      if (result.canSave) {
        setSuccessMessage("Walidacja: brak blokujacych konfliktow (ostrzezenia ponizej).");
      } else {
        setErrorMessage("Wykryto blokujace konflikty. Popraw plan lub sprawdz szczegoly.");
      }
    } catch {
      setErrorMessage("Nie udalo sie wykonac podgladu walidacji.");
    } finally {
      setIsLoading(false);
    }
  }, [baselineById, buildRequest, clearMessages, draftRows]);

  const saveDraftRows = useCallback(
    async (rowsToSave: ScheduleDraftRow[]): Promise<boolean> => {
      if (!hasSemester) {
        return false;
      }

      const complete = validateDraftCompleteness(rowsToSave);
      if (complete) {
        setErrorMessage(complete);
        return false;
      }

      const msg = validateBeforeSave(baselineById, rowsToSave);
      if (msg) {
        setErrorMessage(msg);
        return false;
      }

      const req = buildScheduleSaveRequest(
        semesterIdNum,
        baselineById,
        rowsToSave,
        deletedIds,
        allowRoomCapacityOverride
      );

      setIsLoading(true);
      clearMessages();
      setValidation(null);
      try {
        const result = await scheduleApi.save(req);
        let refreshedCourseMeetings: ScheduleMeetingDto[] | null = null;
        if (isMainScheduleMode(mode)) {
          await refreshMainSchedule();
          skipNextMainScheduleAutoLoadRef.current = true;
        } else if (isCoursesScheduleMode(mode) && selectedCourseId) {
          refreshedCourseMeetings = await loadCourseMeetings();
          await loadCourseList();
        }
        discardEdit();
        const validationToShow =
          isCoursesScheduleMode(mode) && selectedCourseId
            ? resolveCourseValidation(
                result,
                refreshedCourseMeetings
                  ? buildCourseMeetingIdSet(refreshedCourseMeetings)
                  : buildCourseMeetingIdSetFromRows(rowsToSave, selectedCourseId),
                selectedCourseCode
              )
            : result;
        setValidation(validationToShow);
        setSuccessMessage(
          validationToShow.warnings.length > 0
            ? "Zapisano harmonogram. Backend zwrocil ostrzezenia ponizej."
            : "Zapisano harmonogram."
        );
        return true;
      } catch (e) {
        if (isAxiosError(e) && e.response?.status === 409 && e.response.data) {
          const conflictResult = e.response.data as ScheduleValidationResultDto;
          const validationToShow =
            isCoursesScheduleMode(mode) && selectedCourseId
              ? resolveCourseValidation(
                  conflictResult,
                  buildCourseMeetingIdSetFromRows(rowsToSave, selectedCourseId),
                  selectedCourseCode
                )
              : conflictResult;
          setValidation(validationToShow);
          setErrorMessage("Zapis odrzucony z powodu konfliktow.");
        } else {
          setErrorMessage("Nie udalo sie zapisac harmonogramu.");
        }
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [
      allowRoomCapacityOverride,
      baselineById,
      clearMessages,
      deletedIds,
      discardEdit,
      hasSemester,
      loadCourseMeetings,
      loadCourseList,
      mode,
      refreshMainSchedule,
      selectedCourseId,
      selectedCourseCode,
      semesterIdNum,
    ]
  );

  const handleSave = useCallback(async () => {
    await saveDraftRows(draftRows);
  }, [draftRows, saveDraftRows]);

  const commitNewRowsAndSave = useCallback(
    async (rows: ScheduleDraftRow[]): Promise<boolean> => {
      if (rows.length === 0) {
        return false;
      }

      const mergedRows = [...draftRows, ...rows];
      setDraftRows(mergedRows);
      setValidation(null);
      clearMessages();
      return saveDraftRows(mergedRows);
    },
    [clearMessages, draftRows, saveDraftRows]
  );

  const shiftViewRangeByLength = useCallback((direction: -1 | 1) => {
    setViewRangeState((current) => {
      const dayCount =
        Math.floor((current.to.getTime() - current.from.getTime()) / (24 * 60 * 60 * 1000)) + 1;
      return shiftViewRange(current.from, current.to, direction * dayCount);
    });
  }, []);

  const goPrevRange = useCallback(() => {
    shiftViewRangeByLength(-1);
  }, [shiftViewRangeByLength]);

  const goNextRange = useCallback(() => {
    shiftViewRangeByLength(1);
  }, [shiftViewRangeByLength]);

  const goCurrentWeek = useCallback(() => {
    const sem = semesters.find((s) => String(s.id) === semesterId);
    if (sem) {
      setViewRangeState(getDefaultViewRangeForSemester(sem));
      return;
    }
    const from = startOfLocalWeekMonday();
    setViewRangeState(normalizeViewRange(from, addDaysUtc(from, 6)));
  }, [semesterId, semesters]);

  const goFullSemester = useCallback(() => {
    const sem = semesters.find((s) => String(s.id) === semesterId);
    if (sem) {
      setViewRangeState(getFullSemesterViewRange(sem));
    }
  }, [semesterId, semesters]);

  const applyCourseSelectionToRow = useCallback(
    (rowKey: string, courseId: number, courseCode: string, courseTitle: string) => {
      setDraftRows((rows) =>
        rows.map((r) =>
          r.key === rowKey
            ? {
                ...r,
                courseId,
                courseCode,
                courseTitle,
                courseDeliveryId: 0,
                courseDeliveryFormName: "",
              }
            : r
        )
      );
    },
    []
  );

  const applyDeliveryToRow = useCallback(
    async (
      rowKey: string,
      courseDeliveryId: number,
      courseDeliveryFormName: string,
      fallbackLecturerId?: number
    ) => {
      const row = draftRows.find((r) => r.key === rowKey);
      const fallbackPatch: Partial<ScheduleDraftRow> = {
        courseDeliveryId,
        courseDeliveryFormName,
        ...(fallbackLecturerId ? { lecturerId: fallbackLecturerId } : {}),
      };

      if (!row || !hasSemester || !isCoursesScheduleMode(mode)) {
        setDraftRows((rows) =>
          rows.map((r) => (r.key === rowKey ? { ...r, ...fallbackPatch } : r))
        );
        return;
      }

      setIsLoading(true);
      clearMessages();
      try {
        const currentMeetings = getCurrentCoursePlanRows(draftRows, row.courseId, rowKey);
        let result = await scheduleApi.generateCoursePreview(
          row.courseId,
          semesterIdNum,
          false,
          currentMeetings,
          courseDeliveryId
        );
        const capacityConflict = result.blockingConflicts.find(
          (conflict) => conflict.kind === "GeneratorRoomCapacity"
        );

        if (capacityConflict) {
          setIsLoading(false);
          const shouldContinue = window.confirm(capacityConflict.message);
          if (!shouldContinue) {
            setDraftRows((rows) =>
              rows.map((r) => (r.key === rowKey ? { ...r, ...fallbackPatch } : r))
            );
            setValidation({
              canSave: false,
              blockingConflicts: result.blockingConflicts,
              warnings: result.warnings,
            });
            return;
          }

          setIsLoading(true);
          result = await scheduleApi.generateCoursePreview(
            row.courseId,
            semesterIdNum,
            true,
            currentMeetings,
            courseDeliveryId
          );
          setAllowRoomCapacityOverride(true);
        }

        setValidation({
          canSave: result.blockingConflicts.length === 0,
          blockingConflicts: result.blockingConflicts,
          warnings: result.warnings,
        });

        const proposal = result.meetings.find(
          (meeting) => meeting.courseDeliveryId === courseDeliveryId
        ) ?? result.meetings[0];

        setDraftRows((rows) =>
          rows.map((r) => {
            if (r.key !== rowKey) {
              return r;
            }

            if (!proposal) {
              return { ...r, ...fallbackPatch };
            }

            return {
              ...r,
              courseDeliveryId: proposal.courseDeliveryId,
              courseDeliveryFormName: proposal.courseDeliveryFormName,
              roomId: proposal.roomId,
              roomName: proposal.roomName,
              lecturerId: proposal.lecturerId,
              lecturerFullName: proposal.lecturerFullName,
              deliveryModeId: proposal.deliveryModeId,
              deliveryModeName: proposal.deliveryModeName,
              timeGridId: proposal.timeGridId ?? null,
              timeGridName: proposal.timeGridName ?? "",
              startAt: proposal.startAt,
              endAt: proposal.endAt,
            };
          })
        );

        if (!proposal && result.blockingConflicts.length > 0) {
          setErrorMessage("Generator nie znalazl terminu dla wybranej formy. Sprawdz konflikty ponizej.");
        }
      } catch {
        setDraftRows((rows) =>
          rows.map((r) => (r.key === rowKey ? { ...r, ...fallbackPatch } : r))
        );
        setErrorMessage("Nie udalo sie przeliczyc terminu dla wybranej formy.");
      } finally {
        setIsLoading(false);
      }
    },
    [clearMessages, draftRows, hasSemester, mode, semesterIdNum]
  );

  const suggestDeliveryForDraftRow = useCallback(
    async (
      row: ScheduleDraftRow,
      courseDeliveryId: number,
      courseDeliveryFormName: string,
      fallbackLecturerId?: number
    ): Promise<ScheduleDraftRow> => {
      const fallbackRow: ScheduleDraftRow = {
        ...row,
        courseDeliveryId,
        courseDeliveryFormName,
        ...(fallbackLecturerId ? { lecturerId: fallbackLecturerId } : {}),
      };

      if (!hasSemester || !isCoursesScheduleMode(mode)) {
        return fallbackRow;
      }

      setIsLoading(true);
      clearMessages();
      try {
        const currentMeetings = getCurrentCoursePlanRows(draftRows, row.courseId, row.key);
        let result = await scheduleApi.generateCoursePreview(
          row.courseId,
          semesterIdNum,
          false,
          currentMeetings,
          courseDeliveryId
        );
        const capacityConflict = result.blockingConflicts.find(
          (conflict) => conflict.kind === "GeneratorRoomCapacity"
        );

        if (capacityConflict) {
          setIsLoading(false);
          const shouldContinue = window.confirm(capacityConflict.message);
          if (!shouldContinue) {
            setValidation(validationFromGenerateResult(result));
            return fallbackRow;
          }

          setIsLoading(true);
          result = await scheduleApi.generateCoursePreview(
            row.courseId,
            semesterIdNum,
            true,
            currentMeetings,
            courseDeliveryId
          );
          setAllowRoomCapacityOverride(true);
        }

        setValidation(validationFromGenerateResult(result));
        const proposal = result.meetings.find(
          (meeting) => meeting.courseDeliveryId === courseDeliveryId
        ) ?? result.meetings[0];

        if (!proposal) {
          if (result.blockingConflicts.length > 0) {
            setErrorMessage("Generator nie znalazl terminu dla wybranej formy. Sprawdz konflikty ponizej.");
          }
          return fallbackRow;
        }

        return {
          ...row,
          courseDeliveryId: proposal.courseDeliveryId,
          courseDeliveryFormName: proposal.courseDeliveryFormName,
          roomId: proposal.roomId,
          roomName: proposal.roomName,
          lecturerId: proposal.lecturerId,
          lecturerFullName: proposal.lecturerFullName,
          deliveryModeId: proposal.deliveryModeId,
          deliveryModeName: proposal.deliveryModeName,
          timeGridId: proposal.timeGridId ?? null,
          timeGridName: proposal.timeGridName ?? "",
          startAt: proposal.startAt,
          endAt: proposal.endAt,
        };
      } catch {
        setErrorMessage("Nie udalo sie przeliczyc terminu dla wybranej formy.");
        return fallbackRow;
      } finally {
        setIsLoading(false);
      }
    },
    [clearMessages, draftRows, hasSemester, mode, semesterIdNum]
  );

  return {
    mode,
    setMode,
    semesterId,
    setSemesterId,
    viewRangeFrom: viewRange.from,
    viewRangeTo: viewRange.to,
    setViewRange,
    selectedCourseId,
    semesters,
    courseList,
    courseGroups,
    studentGroups,
    students,
    rooms,
    lecturers,
    deliveryModes,
    timeGrids,
    weekData,
    gridRangeMode,
    scheduleGridColumns,
    scheduleGridAxis,
    scheduleSettings,
    semesterGridSummary,
    courseMeetings,
    courseDeliveryOptions,
    isLoading,
    isCourseListLoading,
    isExporting,
    errorMessage,
    successMessage,
    filterCourseIds,
    setFilterCourseIds,
    filterCourseGroupIds,
    setFilterCourseGroupIds,
    filterStudentGroupIds,
    setFilterStudentGroupIds,
    filterStudentProfileIds,
    setFilterStudentProfileIds,
    filterLecturerIds,
    setFilterLecturerIds,
    filterRoomIds,
    setFilterRoomIds,
    filterStatuses,
    setFilterStatuses,
    filterTimeGridIds,
    setFilterTimeGridIds,
    filterDeliveryModeId,
    setFilterDeliveryModeId,
    courseSearchText,
    setCourseSearchText,
    showOnlyUnscheduledCourses,
    setShowOnlyUnscheduledCourses,
    courseMeetingFormFilter,
    setCourseMeetingFormFilter,
    filteredCourseList,
    courseListSortDirection,
    courseListSortKey,
    handleCourseListSortChange,
    editMode,
    hasPendingChanges,
    validation,
    courseValidation,
    draftRows,
    mainRowsForDisplay,
    courseRowsForDisplay,
    filteredCourseMeetingRows,
    missingDeliveryHours,
    totalMissingDeliveryHours,
    hasSemester,
    selectCourseForDetail,
    loadViewRange,
    loadCourseList,
    loadCourseMeetings,
    loadReferenceData,
    startEdit,
    cancelEdit,
    updateRow,
    moveRow,
    removeRow,
    rescheduleRowWithSuccessor,
    createNewRowDraft,
    commitNewRow,
    commitNewRows,
    commitNewRowsAndSave,
    createWizardDraftKey,
    generateCoursePreview,
    handlePreview,
    handleSave,
    exportSchedulePdf,
    exportScheduleICal,
    goPrevRange,
    goNextRange,
    goCurrentWeek,
    goFullSemester,
    clearMessages,
    applyRowMetaFromLists,
    applyCourseSelectionToRow,
    applyDeliveryToRow,
    suggestDeliveryForDraftRow,
  };
}

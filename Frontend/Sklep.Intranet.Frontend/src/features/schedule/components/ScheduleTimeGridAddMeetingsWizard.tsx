import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/common/Modal";
import { scheduleApi } from "@/features/schedule/api/scheduleApi";
import { mapScheduleContextDeliveries } from "@/features/schedule/mappers/scheduleCourseContext";
import type { Course, CourseDelivery } from "@/features/courses/types/course";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import type { Room } from "@/features/rooms/types/room";
import { timeGridApi } from "@/features/time-grids/api/timeGridApi";
import type { TimeGrid, TimeGridCalendarDto } from "@/features/time-grids/types/timeGrid";
import ScheduleDaySlotPanel from "@/features/schedule/components/ScheduleDaySlotPanel";
import ScheduleLecturerPickerModal from "@/features/schedule/components/ScheduleLecturerPickerModal";
import ScheduleRoomListPickerModal from "@/features/schedule/components/ScheduleRoomListPickerModal";
import ScheduleRoomPickerModal, {
  type ScheduleRoomPickerSlotRange,
} from "@/features/schedule/components/ScheduleRoomPickerModal";
import ScheduleWizardCoursePickerField from "@/features/schedule/components/ScheduleWizardCoursePickerField";
import ScheduleWizardBulkMeetingsPreview from "@/features/schedule/components/ScheduleWizardBulkMeetingsPreview";
import ScheduleWizardPlannedEntriesList from "@/features/schedule/components/ScheduleWizardPlannedEntriesList";
import ScheduleWizardTimeBlockButton from "@/features/schedule/components/ScheduleWizardTimeBlockButton";
import TimeGridDaysMultiSelect from "@/features/schedule/components/TimeGridDaysMultiSelect";
import type {
  ScheduleCourseListItemDto,
  ScheduleDraftRow,
  WizardBlockAvailabilityState,
} from "@/features/schedule/types/schedule";
import {
  getBlocksInWindow,
  findBlockByIndex,
  type ScheduleTimeBlock,
} from "@/features/schedule/utils/scheduleBlockHours";
import type { ScheduleGridAxis } from "@/features/schedule/utils/scheduleGridConfig";
import { parseTimeToMinutes } from "@/features/schedule/utils/scheduleDaySlots";
import {
  formatScheduleDateLabel,
  normalizeDateOnlyKeys,
} from "@/features/schedule/utils/scheduleDateKey";
import {
  buildBulkDayPlans,
  buildDraftRowsFromTimeGridPlan,
  computeDeliveryHoursProgress,
  createDefaultManualEntry,
  createPlannedEntryFromBlock,
  isWizardHoursOverplanned,
  stripBlockDerivedEntries,
  sumDayPlansPlannedMinutes,
  sumDraftRowPlannedMinutes,
  type PlannedMeetingEntry,
  type TimeGridWizardDayPlan,
} from "@/features/schedule/utils/scheduleTimeGridWizardPlan";
import {
  buildWizardAvailabilityRequest,
  buildWizardSlotKey,
  getBulkBlockAvailability,
  getBulkManualEntryAvailability,
  getDayBlockAvailability,
  hasUnresolvedWizardConflicts,
  mapAvailabilityResults,
  resolveBlockLockState,
} from "@/features/schedule/utils/scheduleWizardBlockAvailability";
import { dateTimeFromDateKeyAndMinutes } from "@/features/schedule/utils/scheduleDaySlots";
import { STATUS_SCHEDULED } from "@/features/schedule/utils/scheduleSaveMapper";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import { clockMinutesToLessonHoursRounded, formatPlanLessonHours } from "@/utils/lessonHours";

type AssignmentMode = "bulk" | "perDay";

type PendingBlockRoomPick =
  | { block: ScheduleTimeBlock; dateKey: string; kind: "perDay" }
  | { block: ScheduleTimeBlock; kind: "bulk" };

function formatLessonMinuteBalance(minutes: number, lessonHourMinutes: number): string {
  if (minutes <= 0) {
    return "0 min";
  }

  if (lessonHourMinutes > 0 && minutes % lessonHourMinutes === 0) {
    return `${minutes / lessonHourMinutes} h`;
  }

  return `${minutes} min`;
}

function buildBlockSlotRanges(
  dateKeys: string[],
  block: ScheduleTimeBlock
): ScheduleRoomPickerSlotRange[] {
  return dateKeys.map((dateKey) => ({
    startAt: toLocalDateTimeString(dateTimeFromDateKeyAndMinutes(dateKey, block.startMinutes)),
    endAt: toLocalDateTimeString(dateTimeFromDateKeyAndMinutes(dateKey, block.endMinutes)),
  }));
}

function buildPlannerOverlapDraftRows(
  dayPlans: TimeGridWizardDayPlan[],
  courseId: number
): ScheduleDraftRow[] {
  const rows: ScheduleDraftRow[] = [];

  for (const plan of dayPlans) {
    for (const entry of plan.entries) {
      if (entry.roomId <= 0) {
        continue;
      }

      rows.push({
        key: entry.id,
        serverId: null,
        courseId,
        courseCode: "",
        courseTitle: "",
        courseDeliveryId: 0,
        courseDeliveryFormName: "",
        roomId: entry.roomId,
        roomName: "",
        lecturerId: entry.lecturerId,
        lecturerFullName: "",
        deliveryModeId: 0,
        deliveryModeName: "",
        timeGridId: 0,
        timeGridName: "",
        startAt: toLocalDateTimeString(
          dateTimeFromDateKeyAndMinutes(plan.dateKey, entry.startMinutes)
        ),
        endAt: toLocalDateTimeString(dateTimeFromDateKeyAndMinutes(plan.dateKey, entry.endMinutes)),
        status: STATUS_SCHEDULED,
        cancellationReason: "",
        changeReason: "",
        rescheduledFromMeetingId: null,
        topic: "",
        notes: "",
      });
    }
  }

  return rows;
}

interface ScheduleTimeGridAddMeetingsWizardProps {
  axis: ScheduleGridAxis;
  course?: ScheduleCourseListItemDto | null;
  coursePickerMode?: "fixed" | "selectable";
  createDraftKey: () => string;
  deliveryModes: DeliveryMode[];
  draftRows: ScheduleDraftRow[];
  existingPlannedRows?: ScheduleDraftRow[];
  initialTimeGridId?: number;
  isOpen: boolean;
  lessonHourMinutes: number;
  onClose: () => void;
  onConfirm: (rows: ScheduleDraftRow[]) => void | Promise<boolean | void>;
  rooms: Room[];
  semesterId: number;
  standardBlockMinutes: number;
  standardBlocks: ScheduleTimeBlock[];
  timeGrids: TimeGrid[];
}

function buildBulkUnlockKey(blockIndex: number): string {
  return `bulk:${blockIndex}`;
}

function defaultLecturerId(delivery?: CourseDelivery): number {
  return (
    delivery?.lecturers.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0]?.lecturerId ?? 0
  );
}

function WizardSection({
  children,
  disabled = false,
  title,
}: {
  children: ReactNode;
  disabled?: boolean;
  title: string;
}) {
  return (
    <section
      className={[
        "schedule-wizard__section",
        disabled ? "schedule-wizard__section--disabled" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <h3 className="schedule-wizard__section-title">{title}</h3>
      {children}
    </section>
  );
}

export default function ScheduleTimeGridAddMeetingsWizard({
  axis,
  course = null,
  coursePickerMode = "fixed",
  createDraftKey,
  deliveryModes,
  draftRows,
  existingPlannedRows = draftRows,
  initialTimeGridId = 0,
  isOpen,
  lessonHourMinutes,
  onClose,
  onConfirm,
  rooms,
  semesterId,
  standardBlockMinutes,
  standardBlocks,
  timeGrids,
}: ScheduleTimeGridAddMeetingsWizardProps) {
  const isCourseSelectable = coursePickerMode === "selectable";
  const [pickedCourse, setPickedCourse] = useState<ScheduleCourseListItemDto | null>(null);
  const [courseForm, setCourseForm] = useState<Course | null>(null);
  const [courseDeliveryId, setCourseDeliveryId] = useState<number>(0);
  const [timeGridId, setTimeGridId] = useState<number>(0);
  const [calendar, setCalendar] = useState<TimeGridCalendarDto | null>(null);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [dayPlans, setDayPlans] = useState<TimeGridWizardDayPlan[]>([]);
  const [assignmentMode, setAssignmentMode] = useState<AssignmentMode>("perDay");
  const [bulkBlockIndexes, setBulkBlockIndexes] = useState<number[]>([]);
  const [bulkBlockRooms, setBulkBlockRooms] = useState<Record<number, number>>({});
  const [bulkManualEntries, setBulkManualEntries] = useState<PlannedMeetingEntry[]>([]);
  const [previewedBulkManualEntryIds, setPreviewedBulkManualEntryIds] = useState<Set<string>>(
    new Set()
  );
  const [bulkLecturerId, setBulkLecturerId] = useState<number>(0);
  const [bulkRoomId, setBulkRoomId] = useState(0);
  const [pendingBlockRoomPick, setPendingBlockRoomPick] = useState<PendingBlockRoomPick | null>(
    null
  );
  const [availabilityByKey, setAvailabilityByKey] = useState<
    Map<string, WizardBlockAvailabilityState>
  >(new Map());
  const [unlockedBlockKeys, setUnlockedBlockKeys] = useState<Set<string>>(new Set());
  const [loadError, setLoadError] = useState("");
  const [isLoadingCourse, setIsLoadingCourse] = useState(false);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isBulkLecturerPickerOpen, setIsBulkLecturerPickerOpen] = useState(false);
  const [isBulkRoomPickerOpen, setIsBulkRoomPickerOpen] = useState(false);
  const availabilityRequestRef = useRef(0);

  const effectiveCourse = isCourseSelectable ? pickedCourse : course;

  const activeTimeGrids = useMemo(
    () => timeGrids.filter((grid) => grid.isActive && grid.semesterId === semesterId),
    [semesterId, timeGrids]
  );

  const selectedDelivery = useMemo(
    () => courseForm?.deliveries.find((delivery) => delivery.id === courseDeliveryId),
    [courseDeliveryId, courseForm?.deliveries]
  );

  const durationMinutes = selectedDelivery?.durationMinutes ?? 0;
  const preferredStartMinutes = calendar
    ? parseTimeToMinutes(calendar.effectiveRules.preferredStartTime)
    : axis.axisStartMinutes;
  const preferredEndMinutes = calendar
    ? parseTimeToMinutes(calendar.effectiveRules.preferredEndTime)
    : axis.axisEndMinutes;

  const windowBlocks = useMemo(
    () => getBlocksInWindow(standardBlocks, preferredStartMinutes, preferredEndMinutes),
    [preferredEndMinutes, preferredStartMinutes, standardBlocks]
  );

  const standardBlockHeaderLabel = useMemo(() => {
    const lessonHours = clockMinutesToLessonHoursRounded(standardBlockMinutes, lessonHourMinutes);
    const hours = Math.floor(standardBlockMinutes / 60);
    const minutes = standardBlockMinutes % 60;
    const clockLabel =
      minutes > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}min` : `${hours}h`;
    return `Bloki godzinowe (${lessonHours} godz. dyd. = ${clockLabel})`;
  }, [lessonHourMinutes, standardBlockMinutes]);

  const deliveryModeId = effectiveCourse?.deliveryModeId ?? deliveryModes[0]?.id ?? 0;
  const deliveryModeName =
    deliveryModes.find((mode) => mode.id === deliveryModeId)?.name ??
    effectiveCourse?.deliveryModeName ??
    "";

  const normalizedSelectedDates = useMemo(
    () => normalizeDateOnlyKeys(selectedDates),
    [selectedDates]
  );

  useEffect(() => {
    if (!isOpen) {
      setPickedCourse(null);
      setTimeGridId(0);
      setCalendar(null);
      setSelectedDates([]);
      setDayPlans([]);
      setAssignmentMode("perDay");
      setBulkBlockIndexes([]);
      setBulkBlockRooms({});
      setBulkManualEntries([]);
      setPreviewedBulkManualEntryIds(new Set());
      setPendingBlockRoomPick(null);
      setAvailabilityByKey(new Map());
      setUnlockedBlockKeys(new Set());
      setIsBulkLecturerPickerOpen(false);
      setIsBulkRoomPickerOpen(false);
      setBulkRoomId(0);
      setLoadError("");
      setCourseForm(null);
      setCourseDeliveryId(0);
      return;
    }

    if (isCourseSelectable && initialTimeGridId > 0) {
      setTimeGridId(initialTimeGridId);
    }
  }, [initialTimeGridId, isCourseSelectable, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (!effectiveCourse) {
      setCourseForm(null);
      setCourseDeliveryId(0);
      return;
    }

    let cancelled = false;
    setIsLoadingCourse(true);
    setLoadError("");

    void scheduleApi
      .getCourseContext(effectiveCourse.id)
      .then((context) => {
        if (cancelled) {
          return;
        }
        const deliveries = mapScheduleContextDeliveries(context);
        setCourseForm({
          id: context.courseId,
          subjectId: 0,
          subjectCode: "",
          subjectTitle: context.courseTitle,
          semesterId: context.semesterId,
          code: context.courseCode,
          semesterName: "",
          mainLecturerId: null,
          mainLecturerFullName: "",
          isPromoted: false,
          price: 0,
          capacity: 0,
          enrollmentStartAt: null,
          enrollmentEndAt: null,
          defaultDeliveryModeId: context.defaultDeliveryModeId,
          defaultDeliveryModeName: context.defaultDeliveryModeName,
          defaultLocation: "",
          imageUrl: null,
          startDate: context.courseStartDate,
          endDate: context.courseEndDate,
          isActive: true,
          status: 0,
          statusLabel: "",
          isCertified: false,
          isTranscriptAvailable: false,
          isSubsidized: false,
          totalDurationMinutes: 0,
          deliveries,
          meetingCount: 0,
          orderItemCount: 0,
          enrollmentCount: 0,
          occupiedSeats: 0,
          availableSeats: 0,
          isSoldOut: false,
        });
        const firstDelivery = deliveries[0];
        setCourseDeliveryId(firstDelivery?.id ?? 0);
        setBulkLecturerId(defaultLecturerId(firstDelivery));
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Nie udalo sie pobrac form realizacji kursu.");
          setCourseForm(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingCourse(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveCourse?.id, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    if (!selectedDelivery) {
      return;
    }
    setBulkLecturerId((current) => {
      const preferred = defaultLecturerId(selectedDelivery);
      return preferred || current;
    });
  }, [isOpen, selectedDelivery]);

  useEffect(() => {
    if (!isOpen || timeGridId <= 0) {
      setCalendar(null);
      setSelectedDates([]);
      setDayPlans([]);
      return;
    }

    let cancelled = false;
    setIsLoadingCalendar(true);
    setLoadError("");

    void timeGridApi
      .getTimeGridCalendar(timeGridId, semesterId)
      .then((loaded) => {
        if (cancelled) {
          return;
        }
        setCalendar(loaded);
        const dates = normalizeDateOnlyKeys(loaded.columns.map((column) => column.date));
        setSelectedDates(dates);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Nie udalo sie pobrac kalendarza siatki.");
          setCalendar(null);
          setSelectedDates([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingCalendar(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, semesterId, timeGridId]);

  useEffect(() => {
    if (!isOpen || normalizedSelectedDates.length === 0) {
      setDayPlans([]);
      return;
    }

    setDayPlans((current) => {
      const byDate = new Map(current.map((plan) => [plan.dateKey, plan]));
      return normalizedSelectedDates.map(
        (dateKey) => byDate.get(dateKey) ?? { dateKey, entries: [] }
      );
    });
  }, [isOpen, normalizedSelectedDates]);

  useEffect(() => {
    setPreviewedBulkManualEntryIds(new Set());
  }, [assignmentMode, normalizedSelectedDates]);

  const bulkManualEntriesForPlan = useMemo(
    () => bulkManualEntries.filter((entry) => previewedBulkManualEntryIds.has(entry.id)),
    [bulkManualEntries, previewedBulkManualEntryIds]
  );

  const selectedBulkBlocks = useMemo(
    () => standardBlocks.filter((block) => bulkBlockIndexes.includes(block.index)),
    [bulkBlockIndexes, standardBlocks]
  );

  const effectiveDayPlans = useMemo(() => {
    if (assignmentMode === "perDay") {
      return dayPlans;
    }
    return buildBulkDayPlans(
      normalizedSelectedDates,
      selectedBulkBlocks,
      bulkBlockRooms,
      bulkManualEntriesForPlan,
      bulkLecturerId,
      durationMinutes
    );
  }, [
    assignmentMode,
    bulkBlockRooms,
    bulkLecturerId,
    bulkManualEntriesForPlan,
    dayPlans,
    durationMinutes,
    normalizedSelectedDates,
    selectedBulkBlocks,
  ]);

  const deliveryHoursContext = useMemo(() => {
    if (!effectiveCourse || courseDeliveryId <= 0 || !selectedDelivery) {
      return null;
    }

    const baselineMinutes = sumDraftRowPlannedMinutes(
      existingPlannedRows,
      effectiveCourse.id,
      courseDeliveryId
    );
    const wizardMinutes = sumDayPlansPlannedMinutes(effectiveDayPlans);

    return {
      baselineMinutes,
      hoursProgress: computeDeliveryHoursProgress(
        selectedDelivery.durationMinutes,
        baselineMinutes,
        wizardMinutes,
        lessonHourMinutes
      ),
      totalDurationMinutes: selectedDelivery.durationMinutes,
      wizardMinutes,
    };
  }, [
    courseDeliveryId,
    effectiveCourse,
    effectiveDayPlans,
    existingPlannedRows,
    lessonHourMinutes,
    selectedDelivery,
  ]);

  const hoursProgress = deliveryHoursContext?.hoursProgress ?? null;
  const isHoursOverplanned = deliveryHoursContext
    ? isWizardHoursOverplanned(
        deliveryHoursContext.totalDurationMinutes,
        deliveryHoursContext.baselineMinutes,
        deliveryHoursContext.wizardMinutes,
        lessonHourMinutes
      )
    : false;

  const availabilityDayPlans = useMemo(() => {
    if (assignmentMode === "bulk") {
      return buildBulkDayPlans(
        normalizedSelectedDates,
        [],
        {},
        bulkManualEntriesForPlan,
        bulkLecturerId,
        durationMinutes
      );
    }
    return stripBlockDerivedEntries(dayPlans, standardBlocks);
  }, [
    assignmentMode,
    bulkLecturerId,
    bulkManualEntriesForPlan,
    dayPlans,
    durationMinutes,
    normalizedSelectedDates,
    standardBlocks,
  ]);

  useEffect(() => {
    if (!isOpen || normalizedSelectedDates.length === 0 || courseDeliveryId <= 0 || !effectiveCourse) {
      setAvailabilityByKey(new Map());
      return;
    }

    const request = buildWizardAvailabilityRequest({
      semesterId,
      courseId: effectiveCourse.id,
      courseDeliveryId,
      roomId: bulkRoomId,
      lecturerId: bulkLecturerId,
      timeGridId,
      dateKeys: normalizedSelectedDates,
      dayPlans: availabilityDayPlans,
      draftRows,
      preferredStartMinutes,
      preferredEndMinutes,
      standardBlocks,
    });

    if (!request) {
      setAvailabilityByKey(new Map());
      return;
    }

    const requestId = ++availabilityRequestRef.current;
    const timeoutId = window.setTimeout(() => {
      setIsLoadingAvailability(true);
      void scheduleApi
        .evaluateWizardBlockAvailability(request)
        .then((response) => {
          if (availabilityRequestRef.current !== requestId) {
            return;
          }
          setAvailabilityByKey(mapAvailabilityResults(response.results));
        })
        .catch(() => {
          if (availabilityRequestRef.current !== requestId) {
            return;
          }
          setLoadError("Nie udalo sie sprawdzic dostepnosci blokow.");
          setAvailabilityByKey(new Map());
        })
        .finally(() => {
          if (availabilityRequestRef.current === requestId) {
            setIsLoadingAvailability(false);
          }
        });
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    availabilityDayPlans,
    bulkLecturerId,
    bulkRoomId,
    courseDeliveryId,
    draftRows,
    effectiveCourse?.id,
    isOpen,
    normalizedSelectedDates,
    preferredEndMinutes,
    preferredStartMinutes,
    semesterId,
    standardBlocks,
    timeGridId,
  ]);

  useEffect(() => {
    setUnlockedBlockKeys(new Set());
  }, [bulkLecturerId, bulkRoomId, courseDeliveryId, normalizedSelectedDates]);

  const toggleBlockUnlock = (slotKey: string) => {
    setUnlockedBlockKeys((current) => {
      const next = new Set(current);
      if (next.has(slotKey)) {
        next.delete(slotKey);
      } else {
        next.add(slotKey);
      }
      return next;
    });
  };

  const canPickBlock = (dateKey: string, block: ScheduleTimeBlock, unlockKey: string) => {
    if (bulkLecturerId <= 0) {
      return false;
    }

    const availability = getDayBlockAvailability(availabilityByKey, dateKey, block);
    const lockState = resolveBlockLockState({
      availability,
      hasLecturer: bulkLecturerId > 0,
      isLoadingAvailability,
    });

    if (lockState.kind === "prerequisite" || lockState.kind === "loading") {
      return false;
    }

    if (lockState.kind === "free") {
      return true;
    }

    return unlockedBlockKeys.has(unlockKey);
  };

  const canPickBulkBlock = (block: ScheduleTimeBlock) => {
    if (bulkLecturerId <= 0) {
      return false;
    }

    const availability = getBulkBlockAvailability(
      availabilityByKey,
      normalizedSelectedDates,
      block
    );
    const lockState = resolveBlockLockState({
      availability,
      hasLecturer: bulkLecturerId > 0,
      isLoadingAvailability,
    });

    if (lockState.kind === "prerequisite" || lockState.kind === "loading") {
      return false;
    }

    if (lockState.kind === "free") {
      return true;
    }

    return unlockedBlockKeys.has(buildBulkUnlockKey(block.index));
  };

  const addBlockForDayWithRoom = (
    dateKey: string,
    block: ScheduleTimeBlock,
    roomId: number
  ) => {
    setDayPlans((current) =>
      current.map((plan) => {
        if (plan.dateKey !== dateKey) {
          return plan;
        }
        if (plan.entries.some((entry) => entry.startMinutes === block.startMinutes)) {
          return plan;
        }
        const entry = createPlannedEntryFromBlock(
          block,
          roomId,
          bulkLecturerId,
          durationMinutes
        );
        return {
          ...plan,
          entries: [...plan.entries, entry].sort((a, b) => a.startMinutes - b.startMinutes),
        };
      })
    );
  };

  const requestBlockRoomForDay = (dateKey: string, block: ScheduleTimeBlock) => {
    const unlockKey = buildWizardSlotKey(dateKey, block.index);
    const plan = dayPlans.find((item) => item.dateKey === dateKey);
    if (plan?.entries.some((entry) => entry.startMinutes === block.startMinutes)) {
      return;
    }
    if (!canPickBlock(dateKey, block, unlockKey)) {
      return;
    }
    if (bulkRoomId > 0) {
      setLoadError("");
      addBlockForDayWithRoom(dateKey, block, bulkRoomId);
      return;
    }
    setPendingBlockRoomPick({ kind: "perDay", dateKey, block });
  };

  const handlePendingBlockRoomSelect = (roomId: number) => {
    if (!pendingBlockRoomPick) {
      return;
    }

    if (pendingBlockRoomPick.kind === "perDay") {
      addBlockForDayWithRoom(pendingBlockRoomPick.dateKey, pendingBlockRoomPick.block, roomId);
    } else {
      const blockIndex = pendingBlockRoomPick.block.index;
      setBulkBlockRooms((current) => ({ ...current, [blockIndex]: roomId }));
      setBulkBlockIndexes((current) =>
        current.includes(blockIndex) ? current : [...current, blockIndex].sort((a, b) => a - b)
      );
    }

    setPendingBlockRoomPick(null);
  };

  const addBulkManualEntry = () => {
    if (bulkLecturerId <= 0) {
      return;
    }

    setBulkManualEntries((current) => [
      ...current,
      createDefaultManualEntry(standardBlocks, bulkRoomId, bulkLecturerId, durationMinutes),
    ]);
  };

  const removeBulkManualEntry = (entryId: string) => {
    setPreviewedBulkManualEntryIds((current) => {
      if (!current.has(entryId)) {
        return current;
      }
      const next = new Set(current);
      next.delete(entryId);
      return next;
    });
    setBulkManualEntries((current) => current.filter((entry) => entry.id !== entryId));
  };

  const updateBulkManualEntry = (entryId: string, patch: Partial<PlannedMeetingEntry>) => {
    setPreviewedBulkManualEntryIds((current) => {
      if (!current.has(entryId)) {
        return current;
      }
      const next = new Set(current);
      next.delete(entryId);
      return next;
    });
    setBulkManualEntries((current) =>
      current.map((entry) => (entry.id === entryId ? { ...entry, ...patch } : entry))
    );
  };

  const confirmBulkManualPreview = (entryId: string) => {
    const entry = bulkManualEntries.find((item) => item.id === entryId);
    if (!entry || entry.roomId <= 0 || entry.endMinutes <= entry.startMinutes) {
      return;
    }

    setPreviewedBulkManualEntryIds((current) => new Set([...current, entryId]));
  };

  const addEmptyForDay = (dateKey: string) => {
    if (bulkLecturerId <= 0) {
      return;
    }

    setDayPlans((current) =>
      current.map((plan) => {
        if (plan.dateKey !== dateKey) {
          return plan;
        }
        const entry = createDefaultManualEntry(
          standardBlocks,
          bulkRoomId,
          bulkLecturerId,
          durationMinutes
        );
        return {
          ...plan,
          entries: [...plan.entries, entry].sort((a, b) => a.startMinutes - b.startMinutes),
        };
      })
    );
  };

  const removeEntryForDay = (dateKey: string, entryId: string) => {
    setDayPlans((current) =>
      current.map((plan) =>
        plan.dateKey === dateKey
          ? { ...plan, entries: plan.entries.filter((entry) => entry.id !== entryId) }
          : plan
      )
    );
  };

  const updateEntryForDay = (
    dateKey: string,
    entryId: string,
    patch: Partial<PlannedMeetingEntry>
  ) => {
    setDayPlans((current) =>
      current.map((plan) =>
        plan.dateKey === dateKey
          ? {
              ...plan,
              entries: plan.entries.map((entry) =>
                entry.id === entryId ? { ...entry, ...patch } : entry
              ),
            }
          : plan
      )
    );
  };

  const totalPlannedMeetings = effectiveDayPlans.reduce(
    (sum, plan) => sum + plan.entries.length,
    0
  );

  const allEntriesHaveRooms = effectiveDayPlans.every((plan) =>
    plan.entries.every((entry) => entry.roomId > 0)
  );

  const hasUnresolvedConflicts = useMemo(
    () =>
      hasUnresolvedWizardConflicts({
        assignmentMode,
        availabilityByKey,
        bulkBlockIndexes,
        bulkManualEntryIds: [...previewedBulkManualEntryIds],
        dayPlans,
        normalizedSelectedDates,
        standardBlocks,
      }),
    [
      assignmentMode,
      availabilityByKey,
      bulkBlockIndexes,
      dayPlans,
      normalizedSelectedDates,
      previewedBulkManualEntryIds,
      standardBlocks,
    ]
  );

  const canConfirm =
    Boolean(effectiveCourse && selectedDelivery && calendar && courseDeliveryId > 0 && durationMinutes > 0) &&
    normalizedSelectedDates.length > 0 &&
    totalPlannedMeetings > 0 &&
    allEntriesHaveRooms &&
    !hasUnresolvedConflicts &&
    !isLoadingCourse &&
    !isLoadingCalendar &&
    !isLoadingAvailability;

  const handleConfirm = async () => {
    if (!canConfirm || !selectedDelivery || !calendar || !effectiveCourse || isConfirming) {
      return;
    }

    const rows = buildDraftRowsFromTimeGridPlan(
      {
        course: effectiveCourse,
        courseDelivery: selectedDelivery,
        deliveryModeId,
        deliveryModeName,
        timeGridId: calendar.timeGridId,
        timeGridName: calendar.timeGridName,
        dayPlans: effectiveDayPlans.filter((plan) => plan.entries.length > 0),
      },
      rooms,
      (selectedDelivery.lecturers ?? []).map((lecturer) => ({
        id: lecturer.lecturerId,
        fullName: lecturer.lecturerFullName,
        lecturerTitleName: "",
      })),
      createDraftKey
    );

    setIsConfirming(true);
    try {
      const saved = await onConfirm(rows);
      if (saved !== false) {
        onClose();
      }
    } finally {
      setIsConfirming(false);
    }
  };

  const toggleBulkBlock = (blockIndex: number) => {
    const block = findBlockByIndex(standardBlocks, blockIndex);
    if (!block) {
      return;
    }

    if (bulkBlockIndexes.includes(blockIndex)) {
      setBulkBlockIndexes((current) => current.filter((index) => index !== blockIndex));
      setBulkBlockRooms((current) => {
        const next = { ...current };
        delete next[blockIndex];
        return next;
      });
      return;
    }

    if (!canPickBulkBlock(block)) {
      return;
    }

    if (bulkRoomId > 0) {
      setBulkBlockRooms((current) => ({ ...current, [blockIndex]: bulkRoomId }));
      setBulkBlockIndexes((current) =>
        current.includes(blockIndex) ? current : [...current, blockIndex].sort((a, b) => a - b)
      );
      return;
    }

    setPendingBlockRoomPick({ kind: "bulk", block });
  };

  const lecturerOptions = useMemo<LecturerPickerItem[]>(
    () =>
      (selectedDelivery?.lecturers ?? [])
        .slice()
        .sort((left, right) => left.sortOrder - right.sortOrder)
        .map((lecturer) => ({
          id: lecturer.lecturerId,
          fullName: lecturer.lecturerFullName,
          lecturerTitleName: "",
        })),
    [selectedDelivery?.lecturers],
  );

  const selectedBulkLecturer = lecturerOptions.find((lecturer) => lecturer.id === bulkLecturerId);
  const selectedBulkRoom = rooms.find((room) => room.id === bulkRoomId);

  const pendingRoomPickerSlotRanges = useMemo(() => {
    if (!pendingBlockRoomPick) {
      return null;
    }
    if (pendingBlockRoomPick.kind === "perDay") {
      return buildBlockSlotRanges([pendingBlockRoomPick.dateKey], pendingBlockRoomPick.block);
    }
    return buildBlockSlotRanges(normalizedSelectedDates, pendingBlockRoomPick.block);
  }, [normalizedSelectedDates, pendingBlockRoomPick]);

  const pendingRoomPickerDraftRows = useMemo(() => {
    if (!effectiveCourse) {
      return draftRows;
    }

    const plannerRows = buildPlannerOverlapDraftRows(
      assignmentMode === "perDay" ? dayPlans : effectiveDayPlans,
      effectiveCourse.id
    );
    return [...draftRows, ...plannerRows];
  }, [assignmentMode, dayPlans, draftRows, effectiveDayPlans, effectiveCourse]);

  const pendingRoomPickerSelectedId = useMemo(() => {
    if (!pendingBlockRoomPick || pendingBlockRoomPick.kind !== "bulk") {
      return null;
    }
    return bulkBlockRooms[pendingBlockRoomPick.block.index] ?? null;
  }, [bulkBlockRooms, pendingBlockRoomPick]);

  const plannerOverlapDraftRows = useMemo(
    () => (effectiveCourse ? buildPlannerOverlapDraftRows(dayPlans, effectiveCourse.id) : []),
    [dayPlans, effectiveCourse]
  );

  const bulkPlannerOverlapDraftRows = useMemo(
    () =>
      effectiveCourse ? buildPlannerOverlapDraftRows(effectiveDayPlans, effectiveCourse.id) : [],
    [effectiveCourse, effectiveDayPlans]
  );

  const bulkPlannedMeetingsCount =
    bulkBlockIndexes.length * normalizedSelectedDates.length +
    bulkManualEntriesForPlan.length * normalizedSelectedDates.length;

  const renderDaySlotPanel = (plan: TimeGridWizardDayPlan) => (
    <ScheduleDaySlotPanel
      availabilityByKey={availabilityByKey}
      blocks={windowBlocks}
      standardBlocks={standardBlocks}
      bulkLecturerId={bulkLecturerId}
      dateKey={plan.dateKey}
      dateLabel={formatScheduleDateLabel(plan.dateKey)}
      defaultDurationMinutes={durationMinutes}
      defaultRoomName={selectedBulkRoom?.name}
      draftRows={draftRows}
      entries={plan.entries}
      isLoadingAvailability={isLoadingAvailability}
      key={plan.dateKey}
      lecturers={lecturerOptions}
      onAddBlock={(block) => requestBlockRoomForDay(plan.dateKey, block)}
      onAddEmpty={() => addEmptyForDay(plan.dateKey)}
      onRemoveEntry={(entryId) => removeEntryForDay(plan.dateKey, entryId)}
      onToggleBlockUnlock={toggleBlockUnlock}
      onUpdateEntry={(entryId, patch) => updateEntryForDay(plan.dateKey, entryId, patch)}
      overlapDraftRows={plannerOverlapDraftRows}
      rooms={rooms}
      semesterId={semesterId}
      unlockedBlockKeys={unlockedBlockKeys}
    />
  );

  const hasBulkLecturer = bulkLecturerId > 0;

  if (!isOpen) {
    return null;
  }

  const isBusy = isLoadingCourse || isLoadingCalendar || isLoadingAvailability || isConfirming;

  const renderHoursProgress = (className = "") => {
    if (!hoursProgress) {
      return null;
    }

    const isComplete = hoursProgress.balanceMinutes === 0;
    const exceededMinutes = Math.max(0, -hoursProgress.balanceMinutes);

    return (
      <div
        className={[
          "schedule-wizard__hours-progress",
          isComplete ? "schedule-wizard__hours-progress--complete" : "",
          isHoursOverplanned ? "schedule-wizard__hours-progress--over" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span>Ulozone godz. dydaktyczne</span>
        <strong>
          {hoursProgress.plannedHours}/{hoursProgress.totalHours}
        </strong>
        {isHoursOverplanned ? (
          <em>
            Przekroczono plan o {formatLessonMinuteBalance(exceededMinutes, lessonHourMinutes)}
          </em>
        ) : hoursProgress.remainingMinutes > 0 ? (
          <em>
            Pozostalo:{" "}
            {formatLessonMinuteBalance(hoursProgress.remainingMinutes, lessonHourMinutes)}
          </em>
        ) : (
          <em>Plan godzin dydaktycznych uzupelniony</em>
        )}
      </div>
    );
  };

  return (
    <Modal
      dialogClassName="modal-dialog--schedule-wizard"
      isOpen={isOpen}
      onClose={onClose}
      title="Dodaj spotkania z siatki"
    >
      <div className="schedule-wizard schedule-wizard--scroll">
        <div className="schedule-wizard__content schedule-wizard__content--scroll">
          {loadError ? <div className="form-error">{loadError}</div> : null}
          {isBusy ? <div className="form-info schedule-wizard__loading">Aktualizuje dane...</div> : null}
          {renderHoursProgress("schedule-wizard__hours-progress--top")}

          <WizardSection title="Kurs i forma realizacji">
            <div className="schedule-wizard__panel">
              <div className="field">
                <span id="wizardCourseLabel">Kurs</span>
                {isCourseSelectable ? (
                  <ScheduleWizardCoursePickerField
                    disabled={isBusy}
                    onChange={(_courseId, nextCourse) => {
                      setPickedCourse(nextCourse ?? null);
                    }}
                    selectedCourse={pickedCourse}
                    semesterId={semesterId}
                  />
                ) : (
                  <input
                    disabled
                    id="wizardCourse"
                    readOnly
                    type="text"
                    value={
                      effectiveCourse
                        ? `${effectiveCourse.code} — ${effectiveCourse.subjectTitle}`
                        : ""
                    }
                  />
                )}
              </div>
              <div className="field">
                <label htmlFor="wizardDelivery">Forma realizacji</label>
                <select
                  disabled={isLoadingCourse || !courseForm || !effectiveCourse}
                  id="wizardDelivery"
                  onChange={(event) => setCourseDeliveryId(Number(event.target.value))}
                  value={courseDeliveryId}
                >
                  {(courseForm?.deliveries ?? []).map((delivery) => (
                    <option key={delivery.id} value={delivery.id}>
                      {delivery.courseDeliveryFormName} ({formatPlanLessonHours(delivery.durationMinutes)} godz. dyd.)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </WizardSection>

          <WizardSection disabled={!effectiveCourse} title="Siatka czasowa">
            <div className="schedule-wizard__panel">
              <div className="field">
                <label htmlFor="wizardTimeGrid">Siatka</label>
                <select
                  disabled={!effectiveCourse}
                  id="wizardTimeGrid"
                  onChange={(event) => setTimeGridId(Number(event.target.value))}
                  value={timeGridId}
                >
                  <option value={0}>Wybierz siatke</option>
                  {activeTimeGrids.map((grid) => (
                    <option key={grid.id} value={grid.id}>
                      {grid.name}
                    </option>
                  ))}
                </select>
              </div>
              {calendar ? (
                <div className="schedule-wizard__hint">
                  Kalendarz: <strong>{calendar.timeGridName}</strong> — {calendar.columns.length}{" "}
                  dni, {calendar.effectiveRules.preferredStartTime} -{" "}
                  {calendar.effectiveRules.preferredEndTime}
                </div>
              ) : timeGridId > 0 && isLoadingCalendar ? (
                <div className="schedule-wizard__hint">Laduje kalendarz siatki...</div>
              ) : null}
            </div>
          </WizardSection>

          <WizardSection disabled={!calendar} title="Dni z siatki">
            {calendar ? (
              <TimeGridDaysMultiSelect
                columns={calendar.columns}
                disabled={isLoadingCalendar}
                onChange={(dates) => setSelectedDates(normalizeDateOnlyKeys(dates))}
                selectedDates={normalizedSelectedDates}
              />
            ) : !effectiveCourse ? (
              <div className="schedule-wizard__hint">Wybierz kurs, aby zobaczyc dostepne dni.</div>
            ) : (
              <div className="schedule-wizard__hint">Wybierz siatke, aby zobaczyc dostepne dni.</div>
            )}
          </WizardSection>

          <WizardSection
            disabled={normalizedSelectedDates.length === 0}
            title="Ustawianie spotkan"
          >
            {normalizedSelectedDates.length > 0 ? (
              <>
                <div className="schedule-wizard__bulk-fields schedule-wizard__shared-fields">
                  <div className="schedule-day-slot-panel__picker-field">
                    <span>Prowadzacy (dla nowych blokow)</span>
                    <div className="schedule-room-picker-summary">
                      <div>
                        <strong>{selectedBulkLecturer?.fullName ?? "Wybierz prowadzacego"}</strong>
                      </div>
                      <Button
                        onClick={() => setIsBulkLecturerPickerOpen(true)}
                        type="button"
                        variant="secondary"
                      >
                        Wybierz prowadzacego
                      </Button>
                    </div>
                  </div>
                  <div className="schedule-day-slot-panel__picker-field">
                    <span>Sala (dla nowych blokow)</span>
                    <div className="schedule-room-picker-summary schedule-room-picker-summary--with-actions">
                      <div>
                        <strong>
                          {selectedBulkRoom?.name ?? "Wybierz sale (opcjonalnie)"}
                        </strong>
                      </div>
                      <div className="schedule-room-picker-summary__actions">
                        <Button
                          onClick={() => setIsBulkRoomPickerOpen(true)}
                          type="button"
                          variant="secondary"
                        >
                          Wybierz sale
                        </Button>
                        {bulkRoomId > 0 ? (
                          <Button
                            onClick={() => setBulkRoomId(0)}
                            type="button"
                            variant="secondary"
                          >
                            Wyczysc
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="schedule-wizard__hint">
                  {bulkRoomId > 0
                    ? "Kliknij blok — spotkanie doda sie od razu z wybrana sala. Zajete terminy dla tej sali beda oznaczone na blokach — rozwiaz kolizje przed zapisem."
                    : "Kliknij blok — wybierz sale dla terminu (jak dotychczas). Sale mozesz tez ustawic powyzej dla wszystkich nowych blokow."}
                </p>

                <div className="schedule-wizard__mode-toggle">
                  <label>
                    <input
                      checked={assignmentMode === "perDay"}
                      name="assignmentMode"
                      onChange={() => setAssignmentMode("perDay")}
                      type="radio"
                    />
                    Osobno dla kazdego dnia
                  </label>
                  <label>
                    <input
                      checked={assignmentMode === "bulk"}
                      name="assignmentMode"
                      onChange={() => setAssignmentMode("bulk")}
                      type="radio"
                    />
                    Wspolne bloki dla wszystkich dni
                  </label>
                </div>

                {assignmentMode === "bulk" ? (
                  <div className="schedule-wizard__bulk">
                    <div className="schedule-wizard__bulk-blocks">
                      <div className="schedule-wizard__bulk-slots-header">
                        <strong>{standardBlockHeaderLabel}</strong>
                        <span className="schedule-wizard__hint-inline">
                          Dostepnosc na wszystkich wybranych dniach
                        </span>
                      </div>
                      <div className="schedule-day-slot-panel__blocks">
                        {windowBlocks.map((block) => {
                          const availability = getBulkBlockAvailability(
                            availabilityByKey,
                            normalizedSelectedDates,
                            block
                          );
                          const lockState = resolveBlockLockState({
                            availability,
                            hasLecturer: hasBulkLecturer,
                            isLoadingAvailability,
                          });
                          const unlockKey = buildBulkUnlockKey(block.index);
                          const pickedRoom =
                            bulkBlockRooms[block.index] ??
                            (bulkRoomId > 0 && bulkBlockIndexes.includes(block.index)
                              ? bulkRoomId
                              : undefined);
                          const pickedRoomName = rooms.find((room) => room.id === pickedRoom)?.name;

                          return (
                            <ScheduleWizardTimeBlockButton
                              block={block}
                              isPicked={bulkBlockIndexes.includes(block.index)}
                              isUnlocked={unlockedBlockKeys.has(unlockKey)}
                              key={block.index}
                              lockState={
                                pickedRoomName
                                  ? {
                                      ...lockState,
                                      label: lockState.kind === "free" ? pickedRoomName : lockState.label,
                                      detail:
                                        lockState.kind === "free"
                                          ? `Sala: ${pickedRoomName}`
                                          : lockState.detail,
                                    }
                                  : lockState
                              }
                              onAdd={() => toggleBulkBlock(block.index)}
                              onToggleUnlock={() => toggleBlockUnlock(unlockKey)}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <ScheduleWizardPlannedEntriesList
                      addDisabled={!hasBulkLecturer}
                      availabilityByKey={availabilityByKey}
                      dateKeys={normalizedSelectedDates}
                      defaultDurationMinutes={durationMinutes}
                      draftRows={draftRows}
                      emptyMessage="Brak recznych spotkan — dodaj wlasny termin dla wszystkich dni."
                      entries={bulkManualEntries}
                      getEntryAvailabilityState={(entryId) =>
                        getBulkManualEntryAvailability(
                          availabilityByKey,
                          entryId,
                          normalizedSelectedDates
                        )
                      }
                      lecturers={lecturerOptions}
                      onAddEmpty={addBulkManualEntry}
                      onConfirmPreview={confirmBulkManualPreview}
                      onRemoveEntry={removeBulkManualEntry}
                      onUpdateEntry={updateBulkManualEntry}
                      overlapDraftRows={bulkPlannerOverlapDraftRows}
                      previewedEntryIds={previewedBulkManualEntryIds}
                      rooms={rooms}
                      semesterId={semesterId}
                      title="Reczne spotkania (wszystkie dni)"
                    />

                    <ScheduleWizardBulkMeetingsPreview
                      dayPlans={effectiveDayPlans}
                      lecturers={lecturerOptions}
                      rooms={rooms}
                    />

                    <div className="schedule-wizard__summary">
                      Utworzy <strong>{bulkPlannedMeetingsCount}</strong> spotkan
                      {bulkBlockIndexes.length > 0 || bulkManualEntriesForPlan.length > 0
                        ? ` (${[
                            bulkBlockIndexes.length > 0
                              ? `${bulkBlockIndexes.length} blokow`
                              : "",
                            bulkManualEntriesForPlan.length > 0
                              ? `${bulkManualEntriesForPlan.length} recznych`
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" + ")} x ${normalizedSelectedDates.length} dni)`
                        : ""}
                      .
                    </div>
                  </div>
                ) : (
                  <div className="schedule-wizard__days-stack">
                    {dayPlans
                      .filter((plan) => normalizedSelectedDates.includes(plan.dateKey))
                      .map((plan) => renderDaySlotPanel(plan))}
                  </div>
                )}
              </>
            ) : (
              <div className="schedule-wizard__hint">Zaznacz co najmniej jeden dzien.</div>
            )}
          </WizardSection>

          {totalPlannedMeetings > 0 ? (
            <div className="schedule-wizard__summary schedule-wizard__summary--footer">
              Lacznie zaplanowano <strong>{totalPlannedMeetings}</strong> spotkan.
            </div>
          ) : null}
        </div>

        <div className="schedule-wizard__footer">
          {renderHoursProgress("schedule-wizard__hours-progress--footer")}
          {hasUnresolvedConflicts && totalPlannedMeetings > 0 ? (
            <p className="schedule-wizard__hint schedule-wizard__hint--footer">
              Rozwiaz kolizje w zaplanowanych terminach, aby zapisac harmonogram.
            </p>
          ) : null}
          {isHoursOverplanned && totalPlannedMeetings > 0 ? (
            <p className="schedule-wizard__hint schedule-wizard__hint--footer schedule-wizard__hint--warning">
              Uwaga: przekroczono plan godzin dydaktycznych dla wybranej formy.
            </p>
          ) : null}
          <Button disabled={isBusy} onClick={onClose} type="button" variant="secondary">
            Anuluj
          </Button>
          <Button
            disabled={!canConfirm || isBusy}
            onClick={() => void handleConfirm()}
            type="button"
            variant="success"
          >
            {isConfirming ? "Zapisuje..." : `Potwierdz (${totalPlannedMeetings})`}
          </Button>
        </div>
      </div>

      {pendingRoomPickerSlotRanges ? (
        <ScheduleRoomPickerModal
          draftRows={pendingRoomPickerDraftRows}
          isOpen={pendingBlockRoomPick !== null}
          onClose={() => setPendingBlockRoomPick(null)}
          onSelect={handlePendingBlockRoomSelect}
          rooms={rooms}
          selectedRoomId={pendingRoomPickerSelectedId}
          semesterId={semesterId}
          slotRanges={pendingRoomPickerSlotRanges}
        />
      ) : null}

      <ScheduleLecturerPickerModal
        isOpen={isBulkLecturerPickerOpen}
        onClose={() => setIsBulkLecturerPickerOpen(false)}
        onSelect={(lecturer) => setBulkLecturerId(lecturer.id)}
        selectedLecturerId={bulkLecturerId}
      />

      <ScheduleRoomListPickerModal
        isOpen={isBulkRoomPickerOpen}
        onClose={() => setIsBulkRoomPickerOpen(false)}
        onSelect={setBulkRoomId}
        rooms={rooms}
        selectedRoomId={bulkRoomId > 0 ? bulkRoomId : null}
      />
    </Modal>
  );
}

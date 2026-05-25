import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { ScheduleDraftRow, ScheduleGridColumn } from "@/features/schedule/types/schedule";
import {
  formatDayKey,
  formatUtcCalendarDayKey,
  groupRowsByDay,
  placeIntoLanes,
} from "@/features/schedule/utils/scheduleGridLayout";
import { toLocalDateTimeString } from "@/features/schedule/utils/scheduleDatetime";
import {
  STATUS_CANCELLED,
  STATUS_COMPLETED,
  STATUS_RESCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";
import { getScheduleStatusPresentation } from "@/features/schedule/utils/scheduleStatusPresentation";

const HOUR_START = 0;
const HOUR_END = 24;
const TOTAL_HOURS = HOUR_END - HOUR_START;
const TOTAL_MINUTES = TOTAL_HOURS * 60;
const PX_PER_MINUTE = 1;
const HOUR_HEIGHT = 60 * PX_PER_MINUTE;
const GRID_BODY_HEIGHT = TOTAL_MINUTES * PX_PER_MINUTE;
const MIN_CARD_HEIGHT = 26;
const DRAG_STEP_MINUTES = 15;
const DRAG_ACTIVATION_DISTANCE = 8;

interface ScheduleGridViewProps {
  columns: ScheduleGridColumn[];
  rows: ScheduleDraftRow[];
  editMode: boolean;
  isLoading: boolean;
  onEditRow: (key: string) => void;
  onMoveRow: (key: string, startAt: string, endAt: string) => void;
}

interface CardGeometry {
  top: number;
  height: number;
}

interface DragSnapshot {
  key: string;
  durationMinutes: number;
  sourceDayIndex: number;
  sourceStartMinutes: number;
  targetDayIndex: number;
  targetStartMinutes: number;
}

interface ActiveDragData {
  key: string;
  durationMinutes: number;
  dayIndex: number;
  startMinutes: number;
}

interface ScheduleDayColumnProps {
  day: Date;
  dayIndex: number;
  isDropTarget: boolean;
  children: ReactNode;
}

interface ScheduleGridCardProps {
  dayIndex: number;
  draggable: boolean;
  geometry: CardGeometry;
  isDragging: boolean;
  lane: number;
  onEditRow: (key: string) => void;
  onPrepareDrag: (key: string) => void;
  row: ScheduleDraftRow;
  statusClassName: string;
  statusLabel: string;
  totalLanes: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function formatTimeRange(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  return `${pad2(s.getHours())}:${pad2(s.getMinutes())} - ${pad2(e.getHours())}:${pad2(e.getMinutes())}`;
}

function clampMinutesFromStart(date: Date): number {
  const minutesInDay = date.getHours() * 60 + date.getMinutes();
  const offsetFromAxisStart = minutesInDay - HOUR_START * 60;
  return Math.min(Math.max(offsetFromAxisStart, 0), TOTAL_MINUTES);
}

function computeCardGeometry(row: ScheduleDraftRow): CardGeometry | null {
  const start = new Date(row.startAt);
  const end = new Date(row.endAt);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
    return null;
  }

  const endOfAxisMinutes = HOUR_END * 60;
  const startMinutesInDay = start.getHours() * 60 + start.getMinutes();
  const endMinutesInDay = end.getHours() * 60 + end.getMinutes();
  if (endMinutesInDay <= HOUR_START * 60 || startMinutesInDay >= endOfAxisMinutes) {
    return null;
  }

  const top = clampMinutesFromStart(start) * PX_PER_MINUTE;
  const clampedEnd = clampMinutesFromStart(end) * PX_PER_MINUTE;
  const height = Math.max(MIN_CARD_HEIGHT, clampedEnd - top);
  return { top, height };
}

function getDurationMinutes(row: ScheduleDraftRow): number {
  const start = new Date(row.startAt).getTime();
  const end = new Date(row.endAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 135;
  }

  return Math.max(DRAG_STEP_MINUTES, Math.round((end - start) / 60000));
}

function getStartMinutes(row: ScheduleDraftRow): number {
  const start = new Date(row.startAt);
  if (!Number.isFinite(start.getTime())) {
    return 0;
  }

  return start.getHours() * 60 + start.getMinutes();
}

function isRowDraggable(row: ScheduleDraftRow): boolean {
  return (
    row.status !== STATUS_COMPLETED &&
    row.status !== STATUS_CANCELLED &&
    row.status !== STATUS_RESCHEDULED
  );
}

function roundToStep(minutes: number): number {
  return Math.round(minutes / DRAG_STEP_MINUTES) * DRAG_STEP_MINUTES;
}

function snapDeltaMinutes(deltaMinutes: number): number {
  const direction = deltaMinutes < 0 ? -1 : 1;
  return direction * Math.floor(Math.abs(deltaMinutes) / DRAG_STEP_MINUTES) * DRAG_STEP_MINUTES;
}

function clampStartMinutes(minutes: number, durationMinutes: number): number {
  const maxStart = Math.max(0, TOTAL_MINUTES - durationMinutes);
  return Math.min(Math.max(roundToStep(minutes), 0), maxStart);
}

function getTargetStartMinutes(
  sourceStartMinutes: number,
  deltaYPixels: number,
  durationMinutes: number
): number {
  return clampStartMinutes(
    sourceStartMinutes + snapDeltaMinutes(deltaYPixels / PX_PER_MINUTE),
    durationMinutes
  );
}

function getDayIndexFromOver(overId: string | number | null | undefined): number | null {
  if (typeof overId !== "string" || !overId.startsWith("schedule-day-")) {
    return null;
  }

  const value = Number(overId.replace("schedule-day-", ""));
  return Number.isFinite(value) ? value : null;
}

function getDraggableId(key: string): string {
  return `schedule-meeting-${key}`;
}

function getActiveDragData(data: unknown): ActiveDragData | null {
  if (
    !data ||
    typeof data !== "object" ||
    !("key" in data) ||
    !("dayIndex" in data) ||
    !("durationMinutes" in data) ||
    !("startMinutes" in data)
  ) {
    return null;
  }

  const value = data as Record<string, unknown>;
  if (
    typeof value.key !== "string" ||
    typeof value.dayIndex !== "number" ||
    typeof value.durationMinutes !== "number" ||
    typeof value.startMinutes !== "number"
  ) {
    return null;
  }

  return {
    key: value.key,
    dayIndex: value.dayIndex,
    durationMinutes: value.durationMinutes,
    startMinutes: value.startMinutes,
  };
}

function getDayIndexForRow(row: ScheduleDraftRow, days: Date[]): number | null {
  const start = new Date(row.startAt);
  if (!Number.isFinite(start.getTime())) {
    return null;
  }

  const locKey = formatDayKey(start);
  const utcKey = formatUtcCalendarDayKey(start);
  const index = days.findIndex((d) => {
    const dk = formatDayKey(d);
    return dk === locKey || dk === utcKey;
  });
  return index >= 0 ? index : null;
}

function ScheduleDayColumn({ day: _day, dayIndex, isDropTarget, children }: ScheduleDayColumnProps) {
  const { setNodeRef } = useDroppable({
    id: `schedule-day-${dayIndex}`,
    data: { dayIndex },
  });

  return (
    <div
      className={`schedule-grid-day-column${isDropTarget ? " is-drop-target" : ""}`}
      ref={setNodeRef}
    >
      {children}
    </div>
  );
}

function ScheduleGridCard({
  dayIndex,
  draggable,
  geometry,
  isDragging,
  lane,
  onEditRow,
  onPrepareDrag,
  row,
  statusClassName,
  statusLabel,
  totalLanes,
}: ScheduleGridCardProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: getDraggableId(row.key),
    data: {
      dayIndex,
      durationMinutes: getDurationMinutes(row),
      key: row.key,
      startMinutes: getStartMinutes(row),
    },
    disabled: !draggable,
  });

  const widthPercent = 100 / totalLanes;

  return (
    <article
      className={`schedule-grid-card ${statusClassName} has-info-action${
        draggable ? " is-draggable" : ""
      }${isDragging ? " is-dragging" : ""}`}
      ref={setNodeRef}
      onPointerDownCapture={() => {
        if (draggable) {
          onPrepareDrag(row.key);
        }
      }}
      style={{
        top: geometry.top,
        height: geometry.height,
        left: `${lane * widthPercent}%`,
        width: `calc(${widthPercent}% - 4px)`,
        transform: transform
          ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)`
          : undefined,
      }}
      {...(draggable ? attributes : {})}
      {...(draggable ? listeners : {})}
    >
      <div className="schedule-grid-card-topline">
        <strong>{formatTimeRange(row.startAt, row.endAt)}</strong>
        <span className={`schedule-status-badge ${statusClassName}`}>{statusLabel}</span>
      </div>
      <div className="schedule-grid-card-title">
        <strong>{row.courseCode || "-"}</strong>
        {row.courseTitle ? <span>{row.courseTitle}</span> : null}
      </div>
      <div className="schedule-grid-card-badges">
        <span className="schedule-delivery-badge">
          {row.courseDeliveryFormName || "Brak formy"}
        </span>
      </div>
      <div className="schedule-grid-card-meta">
        <span>{row.roomName || "Brak sali"}</span>
        <span>{row.lecturerFullName || "Brak prowadzacego"}</span>
        {row.timeGridName ? <span>{row.timeGridName}</span> : null}
      </div>
      <button
        aria-label={`Edytuj spotkanie ${row.courseCode || row.key}`}
        className="schedule-grid-card-info-button"
        onClick={(event) => {
          event.stopPropagation();
          onEditRow(row.key);
        }}
        onPointerDown={(event) => event.stopPropagation()}
        title="Edytuj spotkanie"
        type="button"
      >
        i
      </button>
    </article>
  );
}

export default function ScheduleGridView({
  columns,
  rows,
  editMode,
  isLoading,
  onEditRow,
  onMoveRow,
}: ScheduleGridViewProps) {
  const days = useMemo(
    () =>
      columns.map((column) => {
        const d = column.date;
        return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
      }),
    [columns]
  );

  const columnCount = columns.length;
  const gridTemplateColumns =
    columnCount > 0 ? `56px repeat(${columnCount}, minmax(120px, 1fr))` : "56px 1fr";
  const gridMinWidth = columnCount > 0 ? `${56 + 120 * columnCount}px` : "200px";
  const [dragSnapshot, setDragSnapshot] = useState<DragSnapshot | null>(null);
  const preparedDragKeyRef = useRef<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: DRAG_ACTIVATION_DISTANCE,
      },
    })
  );

  const placedByDay = useMemo(() => {
    const rowsPerDay = groupRowsByDay(rows, days);
    const result = new Map<string, ReturnType<typeof placeIntoLanes>>();
    for (const day of days) {
      const key = formatDayKey(day);
      const dayRows = rowsPerDay.get(key) ?? [];
      result.set(key, placeIntoLanes(dayRows));
    }
    return result;
  }, [days, rows]);

  const hourLabels = useMemo(() => {
    return Array.from({ length: TOTAL_HOURS }, (_, index) => HOUR_START + index);
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    const data = getActiveDragData(event.active.data.current);
    const key = preparedDragKeyRef.current ?? data?.key ?? null;
    if (!key || !data || event.active.id !== getDraggableId(data.key)) {
      return;
    }

    const row = rows.find((candidate) => candidate.key === key);
    const dayIndex = row ? getDayIndexForRow(row, days) : null;
    if (!row || dayIndex === null) {
      return;
    }

    const startMinutes = getStartMinutes(row);
    setDragSnapshot({
      key: row.key,
      durationMinutes: getDurationMinutes(row),
      sourceDayIndex: dayIndex,
      sourceStartMinutes: startMinutes,
      targetDayIndex: dayIndex,
      targetStartMinutes: startMinutes,
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const snapshot = dragSnapshot;
    setDragSnapshot(null);
    preparedDragKeyRef.current = null;

    if (!snapshot) {
      return;
    }

    const overDayIndex = getDayIndexFromOver(event.over?.id);
    const targetDayIndex = overDayIndex ?? snapshot.targetDayIndex ?? snapshot.sourceDayIndex;
    const isSameDay = targetDayIndex === snapshot.sourceDayIndex;
    const isTinyMove =
      isSameDay &&
      Math.abs(event.delta.x) < DRAG_ACTIVATION_DISTANCE &&
      Math.abs(event.delta.y) < DRAG_STEP_MINUTES;

    if (isTinyMove) {
      return;
    }

    const targetStartMinutes = getTargetStartMinutes(
      snapshot.sourceStartMinutes,
      event.delta.y,
      snapshot.durationMinutes
    );
    if (isSameDay && targetStartMinutes === snapshot.sourceStartMinutes) {
      return;
    }

    const day = days[targetDayIndex];
    if (!day) {
      return;
    }

    const start = new Date(day);
    start.setHours(0, targetStartMinutes, 0, 0);
    const end = new Date(start.getTime() + snapshot.durationMinutes * 60000);
    onMoveRow(snapshot.key, toLocalDateTimeString(start), toLocalDateTimeString(end));
  };

  const handleDragCancel = () => {
    setDragSnapshot(null);
    preparedDragKeyRef.current = null;
  };

  const handlePrepareDrag = (key: string) => {
    preparedDragKeyRef.current = key;
  };

  if (isLoading && rows.length === 0) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  if (columns.length === 0) {
    return <div className="empty-box">Brak kolumn do wyswietlenia.</div>;
  }

  return (
    <DndContext
      collisionDetection={pointerWithin}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
      sensors={sensors}
    >
      <div className="schedule-grid-scroll">
        <div
          className="schedule-grid"
          style={{
            gridTemplateColumns: gridTemplateColumns,
            minWidth: gridMinWidth,
          }}
        >
          <div className="schedule-grid-corner" aria-hidden="true" />
          <div
            className="schedule-grid-days-header"
            style={{ gridTemplateColumns: `repeat(${columnCount}, 1fr)` }}
          >
            {columns.map((column) => (
                <div
                  className="schedule-grid-day-header"
                  key={column.key}
                  title={column.rangeName ?? undefined}
                >
                  <strong>{column.label}</strong>
                  {column.rangeName ? <span>{column.rangeName}</span> : null}
                </div>
              ))}
          </div>

          <div className="schedule-grid-hours" style={{ height: GRID_BODY_HEIGHT }}>
            {hourLabels.map((hour) => (
              <div
                className="schedule-grid-hour-slot"
                key={hour}
                style={{ height: HOUR_HEIGHT }}
              >
                <span className="schedule-grid-hour-label">{pad2(hour)}:00</span>
              </div>
            ))}
          </div>

          <div
            className="schedule-grid-days"
            style={{
              height: GRID_BODY_HEIGHT,
              gridTemplateColumns: `repeat(${columnCount}, 1fr)`,
            }}
          >
            {days.map((day, dayIndex) => {
              const dayKey = formatDayKey(day);
              const placed = placedByDay.get(dayKey) ?? [];
              const isDropTarget = dragSnapshot?.targetDayIndex === dayIndex;
              return (
                <ScheduleDayColumn day={day} dayIndex={dayIndex} isDropTarget={isDropTarget} key={dayKey}>
                  {hourLabels.map((hour) => (
                    <div
                      aria-hidden="true"
                      className="schedule-grid-hour-line"
                      key={hour}
                      style={{ top: (hour - HOUR_START) * HOUR_HEIGHT }}
                    />
                  ))}
                  {placed.map(({ row, lane, totalLanes }) => {
                    const geometry = computeCardGeometry(row);
                    if (!geometry) {
                      return null;
                    }
                    const status = getScheduleStatusPresentation(row.status);
                    const draggable = editMode && isRowDraggable(row);
                    const isDragging = dragSnapshot?.key === row.key;
                    return (
                      <ScheduleGridCard
                        dayIndex={dayIndex}
                        draggable={draggable}
                        geometry={geometry}
                        isDragging={isDragging}
                        key={row.key}
                        lane={lane}
                        onEditRow={onEditRow}
                        onPrepareDrag={handlePrepareDrag}
                        row={row}
                        statusClassName={status.className}
                        statusLabel={status.label}
                        totalLanes={totalLanes}
                      />
                    );
                  })}
                </ScheduleDayColumn>
              );
            })}
          </div>
        </div>
      </div>
    </DndContext>
  );
}

import type { Ionicons } from '@expo/vector-icons';

import type { RowTone } from '@/home/components/HomeListRow';
import { formatClockTime, formatShortDate, isToday, isTomorrow } from '@/home/homeFormat';
import type { StudentCourseTaskListItem } from '@/my-courses/types';

type IconName = keyof typeof Ionicons.glyphMap;

export function isTaskSubmitted(task: StudentCourseTaskListItem) {
  return task.submissionStatus === 1 || task.submissionStatus === 2;
}

function timeOf(value: string | null) {
  if (!value) {
    return null;
  }

  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

/** Nearest deadline first; missed work shows up only when nothing is waiting to be handed in. */
export function pickHomeTasks(
  tasks: StudentCourseTaskListItem[],
  limit: number,
  now = new Date(),
) {
  const open = tasks.filter((task) => !isTaskSubmitted(task));
  const openWithDue = open.map((task) => ({ task, due: timeOf(task.dueDate) }));

  const upcoming = openWithDue
    .filter((entry) => entry.due === null || entry.due >= now.getTime())
    .sort((left, right) => (left.due ?? Number.MAX_SAFE_INTEGER) - (right.due ?? Number.MAX_SAFE_INTEGER))
    .map((entry) => entry.task);

  const overdue = openWithDue
    .filter((entry) => entry.due !== null && entry.due < now.getTime())
    .sort((left, right) => (right.due ?? 0) - (left.due ?? 0))
    .map((entry) => entry.task);

  const submitted = tasks
    .filter(isTaskSubmitted)
    .sort((left, right) => (timeOf(right.submittedAt) ?? 0) - (timeOf(left.submittedAt) ?? 0));

  const waiting = upcoming.length > 0 ? upcoming : overdue;

  return {
    tasks: [...waiting, ...submitted].slice(0, limit),
    /** Everything still to hand in, so the counter does not shrink to the visible rows. */
    openCount: open.length,
  };
}

export type TaskRowLook = {
  icon: IconName;
  tone: RowTone;
  trailing: string;
  trailingMeta?: string;
  urgent: boolean;
};

/** Deadline or handed-in state for one row, so submitted work never looks overdue. */
export function describeTask(task: StudentCourseTaskListItem, now = new Date()): TaskRowLook {
  if (task.submissionStatus === 2) {
    const points =
      task.earnedPoints !== null && task.maxPoints !== null
        ? `${task.earnedPoints}/${task.maxPoints} pkt`
        : formatShortDate(task.gradedAt) ?? undefined;
    return { icon: 'ribbon-outline', tone: 'cyan', trailing: 'Ocenione', trailingMeta: points, urgent: false };
  }

  if (task.submissionStatus === 1) {
    return {
      icon: 'checkmark-circle-outline',
      tone: 'cyan',
      trailing: 'Oddane',
      trailingMeta: formatShortDate(task.submittedAt) ?? undefined,
      urgent: false,
    };
  }

  const dueDate = task.dueDate;
  const due = timeOf(dueDate);
  if (!dueDate || due === null) {
    return { icon: 'checkbox-outline', tone: 'pink', trailing: 'Bez terminu', urgent: false };
  }

  if (due < now.getTime()) {
    return {
      icon: 'alert-circle-outline',
      tone: 'pink',
      trailing: 'Zaległe',
      trailingMeta: formatShortDate(dueDate) ?? undefined,
      urgent: true,
    };
  }

  if (isToday(dueDate, now)) {
    return {
      icon: 'alarm-outline',
      tone: 'pink',
      trailing: 'Dziś',
      trailingMeta: formatClockTime(dueDate),
      urgent: true,
    };
  }

  if (isTomorrow(dueDate, now)) {
    return {
      icon: 'checkbox-outline',
      tone: 'pink',
      trailing: 'Jutro',
      trailingMeta: formatClockTime(dueDate),
      urgent: false,
    };
  }

  return {
    icon: 'checkbox-outline',
    tone: 'pink',
    trailing: formatShortDate(dueDate) ?? '',
    trailingMeta: formatClockTime(dueDate),
    urgent: false,
  };
}

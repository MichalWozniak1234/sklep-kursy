import type { StudentCourseTaskListItem } from '@/my-courses/types';

export type TaskStatusMeta = {
  label: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
};

/** Submission state wins over the deadline, so handed-in work never looks overdue. */
export function taskStatusMeta(
  task: Pick<StudentCourseTaskListItem, 'submissionStatus' | 'dueDate'>,
  now = new Date(),
): TaskStatusMeta {
  if (task.submissionStatus === 2) {
    return { label: 'Ocenione', tone: 'success' };
  }
  if (task.submissionStatus === 1) {
    return { label: 'Oddane', tone: 'info' };
  }

  if (task.dueDate) {
    const due = new Date(task.dueDate).getTime();
    if (!Number.isNaN(due) && due < now.getTime()) {
      return { label: 'Zaległe', tone: 'danger' };
    }
  }

  return { label: 'Do oddania', tone: 'warning' };
}

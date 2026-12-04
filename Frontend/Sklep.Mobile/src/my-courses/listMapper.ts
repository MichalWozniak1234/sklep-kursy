import type { MyCourseDetail, MyCourseListDelivery, MyCourseListItem } from '@/my-courses/types';

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function readDeliveries(raw: unknown): MyCourseListDelivery[] {
  const record = asRecord(raw);
  const list = record?.deliveries ?? record?.Deliveries;
  if (!Array.isArray(list)) {
    return [];
  }

  return list
    .map<MyCourseListDelivery | null>((item) => {
      const delivery = asRecord(item);
      if (!delivery) {
        return null;
      }

      const id = readNumber(delivery.id ?? delivery.Id);
      if (!id) {
        return null;
      }

      return {
        id,
        formName: readString(delivery.formName ?? delivery.FormName) || 'Forma zajęć',
        sortOrder: readNumber(delivery.sortOrder ?? delivery.SortOrder) ?? 0,
      };
    })
    .filter((item): item is MyCourseListDelivery => item !== null)
    .sort((left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0));
}

export function normalizeMyCourseListItem(raw: unknown): MyCourseListItem | null {
  const item = asRecord(raw);
  const courseId = readNumber(item?.courseId ?? item?.CourseId);
  if (!item || !courseId) {
    return null;
  }

  return {
    enrollmentId: readNumber(item.enrollmentId ?? item.EnrollmentId) ?? 0,
    courseId,
    title: readString(item.title ?? item.Title),
    code: readString(item.code ?? item.Code) || undefined,
    categoryName: readString(item.categoryName ?? item.CategoryName),
    imageUrl: typeof (item.imageUrl ?? item.ImageUrl) === 'string' ? String(item.imageUrl ?? item.ImageUrl) : null,
    durationMinutes: readNumber(item.durationMinutes ?? item.DurationMinutes) ?? 0,
    status: readNumber(item.status ?? item.Status) ?? 0,
    statusLabel: readString(item.statusLabel ?? item.StatusLabel),
    activatedAt: readString(item.activatedAt ?? item.ActivatedAt),
    progressPercentage: readNumber(item.progressPercentage ?? item.ProgressPercentage) ?? 0,
    semesterId: readNumber(item.semesterId ?? item.SemesterId),
    deliveries: readDeliveries(item),
  };
}

export function deliveriesFromDetail(detail: MyCourseDetail): MyCourseListDelivery[] {
  return readDeliveries(detail);
}

export function normalizeMyCourseList(payload: unknown): MyCourseListItem[] {
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload
    .map((item) => normalizeMyCourseListItem(item))
    .filter((item): item is MyCourseListItem => item !== null);
}

export async function hydrateMissingDeliveries(
  courses: MyCourseListItem[],
  fetchDetail: (courseId: number) => Promise<MyCourseDetail>,
) {
  const missing = courses.filter((course) => (course.deliveries?.length ?? 0) === 0);
  if (missing.length === 0) {
    return courses;
  }

  const details = await Promise.all(
    missing.map(async (course) => {
      try {
        const detail = await fetchDetail(course.courseId);
        return [course.courseId, deliveriesFromDetail(detail)] as const;
      } catch {
        return [course.courseId, course.deliveries ?? []] as const;
      }
    }),
  );
  const byCourseId = new Map(details);

  return courses.map((course) => {
    if ((course.deliveries?.length ?? 0) > 0) {
      return course;
    }

    return {
      ...course,
      deliveries: byCourseId.get(course.courseId) ?? [],
    };
  });
}

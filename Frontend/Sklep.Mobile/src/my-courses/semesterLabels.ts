import type { MyAcademicSemester, MyProgramSemester } from '@/my-courses/types';
import { startOfWeekUtc } from '@/utils/dates';

export function formatAcademicSemesterLabel(semester: MyAcademicSemester) {
  const name = semester.name?.trim();
  if (name) {
    return name;
  }
  const typeLabel = semester.type === 1 ? 'letni' : 'zimowy';
  return `${typeLabel} ${semester.academicYearStart}/${semester.academicYearEnd}`;
}

export function formatProgramSemesterLabel(semester: MyProgramSemester) {
  const programLabel = semester.label?.trim() || `Semestr ${semester.semesterNumber}`;
  const academicLabel =
    semester.academicSemesterLabel?.trim() ||
    (semester.academicYearStart && semester.academicYearEnd
      ? `${semester.academicSemesterType === 1 ? 'letni' : 'zimowy'} ${semester.academicYearStart}/${semester.academicYearEnd}`
      : '');

  if (academicLabel && academicLabel !== programLabel) {
    return `${programLabel} · ${academicLabel}`;
  }

  return programLabel;
}

export function getAcademicSemesterRange(semester: MyAcademicSemester) {
  if (semester.startDate && semester.endDate) {
    const start = new Date(semester.startDate);
    const end = new Date(semester.endDate);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      return { start, end };
    }
  }

  if (semester.type === 1) {
    return {
      start: new Date(Date.UTC(semester.academicYearEnd, 1, 16)),
      end: new Date(Date.UTC(semester.academicYearEnd, 8, 30)),
    };
  }

  return {
    start: new Date(Date.UTC(semester.academicYearStart, 9, 1)),
    end: new Date(Date.UTC(semester.academicYearEnd, 1, 15)),
  };
}

export function weekStartForSemester(semester: MyAcademicSemester, today = new Date()) {
  const { start, end } = getAcademicSemesterRange(semester);
  if (today >= start && today <= end) {
    return startOfWeekUtc(today);
  }
  return startOfWeekUtc(start);
}

export function pickDefaultAcademicSemester(semesters: MyAcademicSemester[]) {
  return semesters.find((item) => item.isCurrent) ?? semesters[0] ?? null;
}

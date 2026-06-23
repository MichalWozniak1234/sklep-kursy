export function splitCourseCodeTags(courseCode: string): string[] {
  return courseCode
    .split(/[/,|]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function buildCoursePageTagLabels(formName: string, courseCode: string): string[] {
  const labels = new Set<string>();
  if (formName) {
    labels.add(formName);
  }

  splitCourseCodeTags(courseCode).forEach((part) => labels.add(part));
  return Array.from(labels);
}

export function formatJournalGradeTitle(title: string, maxPoints: number): string {
  const suffix = `(${maxPoints})`;
  if (title.includes(suffix)) {
    return title;
  }

  return `${title}${suffix}`;
}

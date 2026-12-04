import { formatDateTime } from '@/utils/dates';

/**
 * The API keeps one submission per task and overwrites its text, so an extra answer is appended
 * under the old one with a stamp. Nothing the lecturer already saw can disappear this way.
 */
export function appendAnswer(previous: string | null, addition: string, now = new Date()) {
  const base = (previous ?? '').trimEnd();
  const extra = addition.trim();

  if (!extra) {
    return base;
  }
  if (!base) {
    return extra;
  }

  const stamp = formatDateTime(now.toISOString());
  return `${base}\n\n--- Dopisano ${stamp ?? ''} ---\n${extra}`;
}

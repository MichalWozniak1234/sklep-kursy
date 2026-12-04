const MINUTE_MS = 60_000;

function capitalize(value: string) {
  return value.length > 0 ? value[0].toUpperCase() + value.slice(1) : value;
}

function isSameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

export type Greeting = {
  lead: string;
  name: string | null;
};

export function isDaytime(now = new Date()) {
  const hour = now.getHours();
  return hour >= 5 && hour < 18;
}

export function greetingFor(name: string | null, now = new Date()): Greeting {
  const lead = isDaytime(now) ? 'Dzień dobry' : 'Dobry wieczór';
  return { lead, name };
}

export function formatHeroDate(now = new Date()) {
  return capitalize(
    new Intl.DateTimeFormat('pl-PL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(now),
  );
}

export function formatShortDate(value?: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' }).format(date);
}

/** Weekday plus day and month, so nobody shows up on the wrong Thursday. */
export function formatMeetingDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const weekday = new Intl.DateTimeFormat('pl-PL', { weekday: 'short' }).format(date);
  const day = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' }).format(date);
  return capitalize(`${weekday} ${day}`);
}

export function isToday(value: string, now = new Date()) {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && isSameDay(date, now);
}

export function isTomorrow(value: string, now = new Date()) {
  const date = new Date(value);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return !Number.isNaN(date.getTime()) && isSameDay(date, tomorrow);
}

export function formatClockTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' }).format(date);
}

export function formatDayNumber(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : String(date.getDate());
}

export function formatMonthShort(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('pl-PL', { month: 'short' }).format(date).replace('.', '');
}

export type MeetingTiming = {
  label: string;
  /** True while the class is running or about to start, so it can be highlighted. */
  isNow: boolean;
};

export function formatMeetingTiming(startAt: string, endAt: string, now = new Date()): MeetingTiming {
  const start = new Date(startAt);
  const end = new Date(endAt);
  if (Number.isNaN(start.getTime())) {
    return { label: '', isNow: false };
  }

  if (!Number.isNaN(end.getTime()) && now >= start && now <= end) {
    return { label: 'Trwa teraz', isNow: true };
  }

  const minutes = Math.round((start.getTime() - now.getTime()) / MINUTE_MS);
  if (minutes <= 0) {
    return { label: 'Zaraz', isNow: true };
  }
  if (minutes < 60) {
    return { label: `Za ${minutes} min`, isNow: minutes <= 15 };
  }

  if (isSameDay(start, now)) {
    return { label: `Za ${Math.round(minutes / 60)} godz.`, isNow: false };
  }

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (isSameDay(start, tomorrow)) {
    return { label: 'Jutro', isNow: false };
  }

  return {
    label: capitalize(new Intl.DateTimeFormat('pl-PL', { weekday: 'long' }).format(start)),
    isNow: false,
  };
}
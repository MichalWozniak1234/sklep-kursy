import { formatPlanLessonHours } from '../utils/lessonHours';

export function formatPrice(price: number) {
  if (price === 0) {
    return 'Bezpłatny';
  }

  return new Intl.NumberFormat('pl-PL', {
    currency: 'PLN',
    style: 'currency',
  }).format(price);
}

export function formatDuration(minutes: number | null) {
  if (!minutes) {
    return null;
  }

  return `${formatPlanLessonHours(minutes)} godz. dydaktyczne`;
}

export function formatDate(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

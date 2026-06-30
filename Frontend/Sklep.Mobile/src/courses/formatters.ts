export function formatPrice(price: number) {
  if (price === 0) {
    return 'Bezplatny';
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

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes} min`;
  }

  if (remainingMinutes === 0) {
    return `${hours} godz`;
  }

  return `${hours} godz ${remainingMinutes} min`;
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

import { env } from '@/config/env';

export function resolveMediaUrl(path: string | null | undefined) {
  if (!path) {
    return null;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const mediaBase = env.apiUrl.replace(/\/api\/?$/, '');
  return `${mediaBase}${path.startsWith('/') ? path : `/${path}`}`;
}

import { Image } from 'expo-image';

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

/** Warms the image cache so the next page of a catalog renders without empty covers. */
export function prefetchMediaUrls(paths: (string | null | undefined)[]) {
  const urls = paths
    .map((path) => resolveMediaUrl(path))
    .filter((url): url is string => url !== null);

  if (urls.length === 0) {
    return;
  }

  void Image.prefetch(urls, { cachePolicy: 'memory-disk' }).catch(() => undefined);
}

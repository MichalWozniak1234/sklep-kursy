export function getNewsHref(article: { id: number; linkUrl?: string | null }) {
  const linkUrl = article.linkUrl?.trim();
  if (!linkUrl) {
    return `#news/${article.id}`;
  }

  if (linkUrl.startsWith("#")) {
    return linkUrl;
  }

  if (/^https?:\/\//i.test(linkUrl) || linkUrl.startsWith("mailto:") || linkUrl.startsWith("tel:")) {
    return linkUrl;
  }

  return `#${linkUrl.replace(/^\/+/, "")}`;
}

export function isExternalNewsHref(href: string) {
  return /^https?:\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");
}

/** Czy treść HTML z edytora TipTap jest pusta (pusty akapit / sam <br>). */
export function isRichTextEmpty(html: string) {
  const trimmed = html.trim();
  if (!trimmed) {
    return true;
  }
  const compact = trimmed.replace(/\s/g, "");
  return /^(<p>\s*<\/p>|<p><br\s*\/?><\/p>)$/i.test(compact);
}

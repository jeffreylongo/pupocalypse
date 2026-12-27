const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

/**
 * Decode common HTML entities and strip tags into plain text paragraphs.
 * Safe for template binding — never returns markup.
 */
export function decodeHtmlEntities(input: string): string {
  if (!input) {
    return '';
  }

  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (match, name: string) => {
      return NAMED_ENTITIES[name.toLowerCase()] ?? match;
    });
}

/** Strip HTML tags after decoding entities, preserving line breaks. */
export function toPlainText(input: string | null | undefined): string {
  if (!input) {
    return '';
  }

  const decoded = decodeHtmlEntities(input);
  return decoded
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\/\s*p\s*>/gi, '\n\n')
    .replace(/<\/\s*div\s*>/gi, '\n')
    .replace(/<\/\s*li\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Split a bio into clean paragraphs for template rendering. */
export function toParagraphs(input: string | null | undefined): string[] {
  const plain = toPlainText(input);
  if (!plain) {
    return [];
  }
  return plain
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, ' ').replace(/[ \t]{2,}/g, ' ').trim())
    .filter(Boolean);
}

/**
 * Format a numeric count with proper English singular/plural unit labels.
 */
export function formatCount(count: number, singular: string): string {
  return `${count.toLocaleString()} ${singular}${count === 1 ? "" : "s"}`;
}

/**
 * Format line, word, and character counts into a single summary string.
 */
export function formatTextStats(stats: {
  chars: number;
  words: number;
  lines: number;
}): string {
  return `${formatCount(stats.lines, "line")} • ${formatCount(stats.words, "word")} • ${formatCount(stats.chars, "char")}`;
}

/**
 * Compute character, word, and line counts from text content.
 */
export function getTextStats(text: string): {
  chars: number;
  words: number;
  lines: number;
} {
  const chars = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = chars > 0 ? text.split(/\r\n|\r|\n/).length : 0;
  return { chars, words, lines };
}

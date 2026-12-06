const WORDS_PER_MINUTE = 200;

export function calculateReadTime(html: string) {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;|&#\d+;/gi, " ")
    .trim();

  const words = text ? text.split(/\s+/).length : 0;

  return {
    value: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    unit: "minutes",
  };
}

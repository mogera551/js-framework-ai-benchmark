// How a heading is shown. Not how stored text is normalised — that is
// src/lib/text.ts, and the two export the same name deliberately: a heading is
// shouted and a stored note is not.
export function normalise(text: string): string {
  return text.trim().toUpperCase();
}

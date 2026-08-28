// The notes and what can be done to them. No framework anywhere in this file.
//
// The logic lives here rather than in the component so that §4.5-d's pairs can
// state ONE edit each: a transformation of this file lands identically in all
// five editions.

export type Note = { id: string; text: string };

export function addNote(notes: Note[], text: string): Note[] {
  const id = String(notes.length + 1);
  return [...notes, { id, text: text.trim() }];
}

export function removeNote(notes: Note[], id: string): Note[] {
  return notes.filter((n) => n.id !== id);
}

/** What goes into the store. */
export function serialise(notes: Note[]): string {
  return JSON.stringify(notes);
}

/**
 * What comes out of it — or null, where what came out is not notes.
 *
 * A store outlives the version that wrote it, so what is in it is not always
 * what this page would have written. An empty store is not a failure: it is a
 * page that has saved nothing yet.
 */
export function parse(raw: string | null): Note[] | null {
  if (raw === null) return [];
  let held: unknown;
  try {
    held = JSON.parse(raw);
  } catch {
    return null;
  }
  const isList = Array.isArray(held);
  const ok = isList && held.every((n: unknown) => n !== null && typeof n === 'object'
    && typeof (n as Note).id === 'string' && typeof (n as Note).text === 'string');
  if (!isList) return null;
  return ok ? (held as Note[]) : null;
}

// The service the sections come from, and the one way to read what it sends.
// No framework anywhere in this file.
//
// One section comes back holding something that is not text. Nothing in the
// type says which, which is the point: a page finds out while it is reading
// that section and not before.

export type Payload = { name: string; reading: unknown };

export const SECTIONS = ['headlines', 'weather', 'sport'];

const READINGS: Record<string, unknown> = {
  headlines: 'Three stories',
  weather: 42,
  sport: 'Two results',
};

export async function loadSection(name: string): Promise<Payload> {
  await new Promise<void>((resolve) => setTimeout(resolve, 10));
  return { name, reading: READINGS[name] };
}

export function textOf(payload: Payload): string {
  if (typeof payload.reading !== 'string') throw new Error('the reading is not text');
  return payload.reading;
}

// The register and the changes to it. No framework anywhere in this file. // @1+
// // @1+
// The page holds the list of pupils; every change to it goes through a function // @1+
// here, which returns the list as it is after the change. // @1+
// @3{
export type Group = 'Red' | 'Blue';
export type Filter = 'All' | Group;
// }@
export type Pupil = { id: number; name: string }; // @1-1
export type Pupil = { id: number; name: string; present: boolean }; // @2-2
export type Pupil = { id: number; name: string; present: boolean; group: Group }; // @3+

/** The list with a pupil added at the end, or null where the name is blank or already on it. */
export function add(pupils: Pupil[], raw: string): Pupil[] | null {
  const name = raw.trim();
  if (!name || pupils.some((p) => p.name === name)) return null;
  const id = pupils.reduce((most, p) => Math.max(most, p.id), 0) + 1;
  return [...pupils, { id, name }]; // @1-1
  return [...pupils, { id, name, present: false }]; // @2-2
  return [...pupils, { id, name, present: false, group: 'Red' }]; // @3+
}

export const removePupil = (pupils: Pupil[], id: number): Pupil[] => pupils.filter((p) => p.id !== id);
// @2{

export const togglePresent = (pupils: Pupil[], id: number): Pupil[] =>
  pupils.map((p) => (p.id === id ? { ...p, present: !p.present } : p));
// }@
// @3{

export const switchGroup = (pupils: Pupil[], id: number): Pupil[] =>
  pupils.map((p) => (p.id === id ? { ...p, group: p.group === 'Red' ? 'Blue' : 'Red' } : p));

/** The pupils a filter shows. */
export const shownBy = (pupils: Pupil[], filter: Filter): Pupil[] =>
  (filter === 'All' ? pupils : pupils.filter((p) => p.group === filter));
// }@
// @4{

/** The register as the store keeps it. */
export const serialise = (pupils: Pupil[]): string => JSON.stringify({ pupils });

const isPupil = (x: any): x is Pupil =>
  x && typeof x === 'object' && Number.isSafeInteger(x.id) && typeof x.name === 'string' && x.name.trim() !== ''
  && typeof x.present === 'boolean' && (x.group === 'Red' || x.group === 'Blue');

/** The register a store holds: an empty one where it holds nothing, null where it holds something else. */
export function parse(raw: string | null): Pupil[] | null {
  if (raw === null || raw === '') return [];
  let held: any;
  try { held = JSON.parse(raw); } catch { return null; }
  if (!held || !Array.isArray(held.pupils) || !held.pupils.every(isPupil)) return null;
  return held.pupils.map((p: Pupil) => ({ ...p }));
}
// }@

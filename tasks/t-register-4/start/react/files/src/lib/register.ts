// The register and the changes to it. No framework anywhere in this file.
//
// The page holds the list of pupils; every change to it goes through a function
// here, which returns the list as it is after the change.
export type Group = 'Red' | 'Blue';
export type Filter = 'All' | Group;
export type Pupil = { id: number; name: string; present: boolean; group: Group };

/** The list with a pupil added at the end, or null where the name is blank or already on it. */
export function add(pupils: Pupil[], raw: string): Pupil[] | null {
  const name = raw.trim();
  if (!name || pupils.some((p) => p.name === name)) return null;
  const id = pupils.reduce((most, p) => Math.max(most, p.id), 0) + 1;
  return [...pupils, { id, name, present: false, group: 'Red' }];
}

export const removePupil = (pupils: Pupil[], id: number): Pupil[] => pupils.filter((p) => p.id !== id);

export const togglePresent = (pupils: Pupil[], id: number): Pupil[] =>
  pupils.map((p) => (p.id === id ? { ...p, present: !p.present } : p));

export const switchGroup = (pupils: Pupil[], id: number): Pupil[] =>
  pupils.map((p) => (p.id === id ? { ...p, group: p.group === 'Red' ? 'Blue' : 'Red' } : p));

/** The pupils a filter shows. */
export const shownBy = (pupils: Pupil[], filter: Filter): Pupil[] =>
  (filter === 'All' ? pupils : pupils.filter((p) => p.group === filter));

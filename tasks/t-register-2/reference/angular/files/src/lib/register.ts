// The register and the changes to it. No framework anywhere in this file.
//
// The page holds the list of pupils; every change to it goes through a function
// here, which returns the list as it is after the change.
export type Pupil = { id: number; name: string; present: boolean };

/** The list with a pupil added at the end, or null where the name is blank or already on it. */
export function add(pupils: Pupil[], raw: string): Pupil[] | null {
  const name = raw.trim();
  if (!name || pupils.some((p) => p.name === name)) return null;
  const id = pupils.reduce((most, p) => Math.max(most, p.id), 0) + 1;
  return [...pupils, { id, name, present: false }];
}

export const removePupil = (pupils: Pupil[], id: number): Pupil[] => pupils.filter((p) => p.id !== id);

export const togglePresent = (pupils: Pupil[], id: number): Pupil[] =>
  pupils.map((p) => (p.id === id ? { ...p, present: !p.present } : p));

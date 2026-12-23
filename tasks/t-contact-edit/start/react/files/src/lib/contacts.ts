// The contacts. No framework anywhere in this file.

export type Contact = { id: number; name: string; phone: string };

export const CONTACTS: readonly Contact[] = [
  { id: 1, name: 'Mira', phone: '555 0142' },
  { id: 2, name: 'Bogdan', phone: '555 0177' },
  { id: 3, name: 'Selma', phone: '555 0110' },
];

export const added = (contacts: readonly Contact[], name: string, phone: string): Contact[] =>
  [...contacts, { id: contacts.reduce((most, c) => Math.max(most, c.id), 0) + 1, name, phone }];

/** By name from A, upper and lower case alike; two of one name in the order they were added. */
export const inOrder = (contacts: readonly Contact[]): Contact[] =>
  [...contacts].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

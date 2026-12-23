// The hall, before anyone has pressed anything. No framework anywhere in this file.

export type Seat = { id: string; price: number; taken: boolean };

export const HALL: readonly Seat[] = [
  { id: 'A1', price: 12, taken: false },
  { id: 'A2', price: 12, taken: false },
  { id: 'A3', price: 12, taken: true },
  { id: 'A4', price: 12, taken: false },
  { id: 'B1', price: 9, taken: false },
  { id: 'B2', price: 9, taken: true },
  { id: 'B3', price: 9, taken: false },
  { id: 'B4', price: 9, taken: false },
  { id: 'C1', price: 5, taken: false },
  { id: 'C2', price: 5, taken: false },
  { id: 'C3', price: 5, taken: false },
  { id: 'C4', price: 5, taken: true },
];

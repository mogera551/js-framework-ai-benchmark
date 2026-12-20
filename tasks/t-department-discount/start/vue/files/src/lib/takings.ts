// A day's takings, department by department. No framework anywhere in this file.
//
// What the page holds is the list of sales. Every figure it shows — a sale's line
// total, a department's items, takings and share, the day's takings and its
// leading department — follows from that list, and is worked out from it here
// rather than kept beside it. A closed day is kept as its sales, and its figures
// are worked out from them in the same way.

export const DEPARTMENTS = ['Bakery', 'Dairy', 'Produce'] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type Sale = { id: number; item: string; dept: Department; qty: number; price: number };
export type ClosedDay = { sales: Sale[] };

export type DepartmentFigures = { name: Department; items: number; takings: number; share: string };
export type Figures = { departments: DepartmentFigures[]; takings: number; leader: string };

const WHOLE = /^\d+$/;

/** A whole number of at least `least`, or null. */
export function wholeAtLeast(raw: string, least: number): number | null {
  const text = raw.trim();
  if (!WHOLE.test(text)) return null;
  const n = Number(text);
  return Number.isSafeInteger(n) && n >= least ? n : null;
}

export const isDepartment = (x: unknown): x is Department => DEPARTMENTS.includes(x as Department);

/** The sales with one more rung up at the end, or null where the sale is not one. */
export function ringUp(sales: Sale[], dept: string, item: string, qtyRaw: string, priceRaw: string): Sale[] | null {
  const qty = wholeAtLeast(qtyRaw, 1);
  const price = wholeAtLeast(priceRaw, 0);
  if (!isDepartment(dept) || !item.trim() || qty === null || price === null) return null;
  const id = sales.reduce((most, s) => Math.max(most, s.id), 0) + 1;
  return [...sales, { id, item: item.trim(), dept, qty, price }];
}

export const lineTotal = (s: Sale): number => s.qty * s.price;

export const more = (sales: Sale[], id: number): Sale[] =>
  sales.map((s) => (s.id === id ? { ...s, qty: s.qty + 1 } : s));

/** One fewer; a sale at a quantity of one leaves the list. */
export const less = (sales: Sale[], id: number): Sale[] =>
  sales.flatMap((s) => (s.id !== id ? [s] : s.qty > 1 ? [{ ...s, qty: s.qty - 1 }] : []));

export const voidSale = (sales: Sale[], id: number): Sale[] => sales.filter((s) => s.id !== id);

/** A share of the whole as a whole percentage, a half rounded up, in whole-number arithmetic. */
function share(part: number, whole: number): string {
  if (whole === 0) return '0%';
  return `${Math.floor((200 * part + whole) / (2 * whole))}%`;
}

/** Every figure that follows from a list of sales. */
export function figures(sales: Sale[]): Figures {
  const byDept = DEPARTMENTS.map((name) => {
    const mine = sales.filter((s) => s.dept === name);
    return { name, items: mine.reduce((n, s) => n + s.qty, 0), takings: mine.reduce((n, s) => n + lineTotal(s), 0) };
  });
  const takings = byDept.reduce((n, d) => n + d.takings, 0);
  // The most takings; on a level, the department that comes first.
  const leader = takings === 0 ? '' : byDept.reduce((best, d) => (d.takings > best.takings ? d : best)).name;
  return { departments: byDept.map((d) => ({ ...d, share: share(d.takings, takings) })), takings, leader };
}

/** The closed days as the store keeps them. */
export const serialise = (days: ClosedDay[]): string => JSON.stringify({ days });

const isSale = (x: any): x is Sale =>
  x && typeof x === 'object' && Number.isSafeInteger(x.id) && typeof x.item === 'string' && isDepartment(x.dept)
  && Number.isSafeInteger(x.qty) && x.qty >= 1 && Number.isSafeInteger(x.price) && x.price >= 0;

/** The closed days a store holds: none where it holds nothing, null where it holds something else. */
export function parse(raw: string | null): ClosedDay[] | null {
  if (raw === null || raw === '') return [];
  let held: any;
  try { held = JSON.parse(raw); } catch { return null; }
  if (!held || !Array.isArray(held.days)) return null;
  if (!held.days.every((d: any) => d && Array.isArray(d.sales) && d.sales.length > 0 && d.sales.every(isSale))) return null;
  return held.days.map((d: any) => ({ sales: d.sales.map((s: Sale) => ({ ...s })) }));
}

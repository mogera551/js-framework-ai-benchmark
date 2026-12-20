// A day's takings, department by department, with a discount per department. No
// framework anywhere in this file.
//
// What the page holds is the list of sales and the discounts. Every figure it shows
// follows from those two and is worked out from them here. A closed day is kept as
// its sales AND the discounts that stood when it was closed, so its figures are
// worked out from what it was and not from what the discounts are now — and a day
// kept before discounts existed reads as one closed with none.

export const DEPARTMENTS = ['Bakery', 'Dairy', 'Produce'] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type Sale = { id: number; item: string; dept: Department; qty: number; price: number };
export type Discounts = Record<Department, number>;
export type ClosedDay = { sales: Sale[]; discounts: Discounts };

export type DepartmentFigures = { name: Department; items: number; takings: number; share: string };
export type Figures = { departments: DepartmentFigures[]; takings: number; leader: string };

export const NO_DISCOUNTS: Discounts = { Bakery: 0, Dairy: 0, Produce: 0 };

const WHOLE = /^\d+$/;

/** A whole number of at least `least`, or null. */
export function wholeAtLeast(raw: string, least: number): number | null {
  const text = raw.trim();
  if (!WHOLE.test(text)) return null;
  const n = Number(text);
  return Number.isSafeInteger(n) && n >= least ? n : null;
}

/** A discount: a whole percentage from 0 to 100, or null. */
export function discountOf(raw: string): number | null {
  const n = wholeAtLeast(raw, 0);
  return n !== null && n <= 100 ? n : null;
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

/** Quantity times price less the department's discount, a half rounded up, in whole-number arithmetic. */
export const lineTotal = (s: Sale, discounts: Discounts): number =>
  Math.floor((s.qty * s.price * (100 - discounts[s.dept]) + 50) / 100);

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

/** Every figure that follows from a list of sales under a set of discounts. */
export function figures(sales: Sale[], discounts: Discounts): Figures {
  const byDept = DEPARTMENTS.map((name) => {
    const mine = sales.filter((s) => s.dept === name);
    return { name, items: mine.reduce((n, s) => n + s.qty, 0), takings: mine.reduce((n, s) => n + lineTotal(s, discounts), 0) };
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

const isDiscounts = (x: any): boolean =>
  x && typeof x === 'object' && DEPARTMENTS.every((d) => Number.isSafeInteger(x[d]) && x[d] >= 0 && x[d] <= 100);

/**
 * The closed days a store holds: none where it holds nothing, null where it holds
 * something else. A day written before discounts existed has none, and reads as a
 * day closed with every discount at 0, which is what it was.
 */
export function parse(raw: string | null): ClosedDay[] | null {
  if (raw === null || raw === '') return [];
  let held: any;
  try { held = JSON.parse(raw); } catch { return null; }
  if (!held || !Array.isArray(held.days)) return null;
  const ok = held.days.every((d: any) => d && Array.isArray(d.sales) && d.sales.length > 0 && d.sales.every(isSale)
    && (d.discounts === undefined || isDiscounts(d.discounts)));
  if (!ok) return null;
  return held.days.map((d: any) => ({
    sales: d.sales.map((s: Sale) => ({ ...s })),
    discounts: d.discounts === undefined ? { ...NO_DISCOUNTS } : { ...d.discounts },
  }));
}

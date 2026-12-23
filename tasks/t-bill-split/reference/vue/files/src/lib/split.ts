// What a bill comes to, split. No framework anywhere in this file.

export const TIPS = [0, 10, 15, 20];

const whole = (typed: string, least: number): number | null =>
  /^\s*\d+\s*$/.test(typed) && Number(typed) >= least ? Number(typed) : null;

/** The figures for what is in the fields, each "-" while there is nothing to work out. */
export function split(billTyped: string, peopleTyped: string, percent: number) {
  const bill = whole(billTyped, 0);
  const people = whole(peopleTyped, 1);
  if (bill === null || people === null) return { tip: '-', total: '-', each: '-', over: '-' };
  const tip = Math.floor((bill * percent + 50) / 100);
  const total = bill + tip;
  const each = Math.ceil(total / people);
  return { tip, total, each, over: each * people - total };
}

// The carrier's service. No framework anywhere in this file, and the page is to use it
// for every parcel it asks about.
//
// Every answer comes later, and answers do not always come back in the order they were
// asked for. Any of them may fail.

export type Parcel = { code: string; status: string; place: string };

const PARCELS: Parcel[] = [
  { code: 'LM204', status: 'on its way', place: 'Bristol' },
  { code: 'QX881', status: 'delivered', place: 'Truro' },
  { code: 'BD350', status: 'waiting', place: 'Exeter' },
];

/** The parcel with this code, or null where there is none. */
export function track(code: string): Promise<Parcel | null> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.1) reject(new Error('the carrier did not answer'));
      else resolve(PARCELS.find((p) => p.code === code) ?? null);
    }, 100 + Math.random() * 400);
  });
}

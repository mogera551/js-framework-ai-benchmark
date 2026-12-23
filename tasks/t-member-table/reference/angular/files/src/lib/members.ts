// The club's members, in the order of its register. No framework anywhere in this file.

export type Member = { id: number; name: string; town: string; joined: number };

export const MEMBERS: readonly Member[] = [
  { id: 1, name: 'Paula', town: 'Leeds', joined: 2015 },
  { id: 2, name: 'Henrik', town: 'York', joined: 2011 },
  { id: 3, name: 'Amara', town: 'Leeds', joined: 2019 },
  { id: 4, name: 'Tomas', town: 'Hull', joined: 2011 },
  { id: 5, name: 'Bettina', town: 'York', joined: 2008 },
  { id: 6, name: 'Joao', town: 'Selby', joined: 2019 },
  { id: 7, name: 'Clara', town: 'Hull', joined: 2021 },
];

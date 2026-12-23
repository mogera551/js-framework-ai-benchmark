// The questions of the round, in the order they are asked. No framework anywhere in
// this file.

export type Question = { asks: string; choices: string[]; right: string };

export const QUESTIONS: readonly Question[] = [
  { asks: 'Which planet is nearest the sun?', choices: ['Venus', 'Mercury', 'Mars'], right: 'Mercury' },
  { asks: 'How many sides has a hexagon?', choices: ['Six', 'Seven', 'Eight'], right: 'Six' },
  { asks: 'Which of these is a tree?', choices: ['Clover', 'Fern', 'Larch'], right: 'Larch' },
  { asks: 'What do bees make?', choices: ['Silk', 'Honey', 'Resin'], right: 'Honey' },
];

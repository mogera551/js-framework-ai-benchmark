// The board and the four ways it changes. No framework anywhere in this file.
//
// Every one of these takes a board and gives back another. None of them touches
// the one it was given, which is what makes a history of them possible at all:
// a change that edited the board in place would leave nothing to go back to.

export type Card = { id: string; text: string; over: boolean };
export type Board = { cards: Card[]; issued: number };

export function empty(): Board {
  return { cards: [], issued: 0 };
}

export function add(board: Board, text: string): Board {
  const trimmed = text.trim();
  if (trimmed === '') return board;
  const issued = board.issued + 1;
  return { cards: [...board.cards, { id: String(issued), text: trimmed, over: false }], issued };
}

export function rename(board: Board, id: string, text: string): Board {
  const trimmed = text.trim();
  if (trimmed === '') return board;
  return { ...board, cards: board.cards.map((c) => (c.id === id ? { ...c, text: trimmed } : c)) };
}

export function remove(board: Board, id: string): Board {
  return { ...board, cards: board.cards.filter((c) => c.id !== id) };
}

export function turn(board: Board, id: string): Board {
  return { ...board, cards: board.cards.map((c) => (c.id === id ? { ...c, over: !c.over } : c)) };
}

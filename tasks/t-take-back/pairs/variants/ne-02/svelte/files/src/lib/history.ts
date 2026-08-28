// What has happened to the board, so that it can be taken back. No framework
// anywhere in this file.
//
// THE HISTORY HOLDS BOARDS AND NOT CHANGES. Undoing a change by running its
// opposite means writing an opposite for every change there is, and getting one
// of them wrong is a history that is right three times in four. Holding what the
// board WAS is one rule for all of them, and adding a fifth way to change the
// board cannot break it — which is the property this feature is asked for.

import type { Board } from './board';

export type History = { past: Board[]; now: Board; ahead: Board[] };

export function begin(now: Board): History {
  return { past: [], now, ahead: [] };
}

/**
 * A change has happened.
 *
 * WHAT IS AHEAD IS FORGOTTEN. Once a new change is made, the boards that were
 * undone no longer follow from the one that is here, and offering to redo them
 * would offer a future that has stopped being one.
 */
export function did(history: History, next: Board): History {
  if (next === history.now) return history;
  return { past: [...history.past, history.now], now: next, ahead: [] };
}

/** Whether there is anything to take back. */
export function canUndo(history: History): boolean {
  return history.past.length > 0;
}

export function canRedo(history: History): boolean {
  return history.ahead.length > 0;
}

/** Take one back. A history with nothing behind it is returned as it was. */
export function undo(history: History): History {
  if (!canUndo(history)) return history;
  const past = history.past.slice(0, -1);
  const was = history.past[history.past.length - 1] as Board;
  return { past: past.slice(0, -1), now: (past[past.length - 1] ?? was), ahead: [history.now, ...history.ahead] };
}

/** Do it again. A history with nothing ahead of it is returned as it was. */
export function redo(history: History): History {
  if (!canRedo(history)) return history;
  const [next, ...ahead] = history.ahead as [Board, ...Board[]];
  return { past: [...history.past, history.now], now: next, ahead };
}

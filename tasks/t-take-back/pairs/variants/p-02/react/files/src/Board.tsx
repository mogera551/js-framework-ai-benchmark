// The board for react, with taking back.
//
// The component holds a HISTORY and not a board: keeping both would give the
// page two answers to what the board is. Every one of the four changes goes
// through did(), which is what makes undo a property of the board rather than
// of the three changes somebody remembered.
import { useState } from 'react';
import { add, empty, remove, rename, turn, type Board } from './lib/board';
import { begin, canUndo, did, redo, undo, type History } from './lib/history';

export function Board_() {
  const [history, setHistory] = useState<History>(begin(empty()));
  const [fresh, setFresh] = useState('');
  const [status, setStatus] = useState('');

  const change = (how: (b: Board) => Board) => {
    setHistory((was) => did(was, how(was.now)));
    setStatus('');
  };

  const takeBack = () => {
    setHistory((was) => {
      if (!canUndo(was)) { setStatus('nothing to take back'); return was; }
      setStatus('');
      return undo(was);
    });
  };

  const board = history.now;

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={() => change((b) => add(b, fresh))}>Add</button>
      <button data-undo onClick={takeBack}>Take back</button>
      <button data-redo onClick={() => setHistory((was) => redo(was))}>Do again</button>
      <span data-status>{status}</span>
      <ul>
        {board.cards.map((card) => (
          <li key={card.id} data-card>
            <span data-text>{card.text}</span>
            {card.over && <span data-over>turned</span>}
            <button data-rename onClick={() => change((b) => rename(b, card.id, fresh))}>Rename</button>
            <button data-turn onClick={() => change((b) => turn(b, card.id))}>Turn</button>
            <button data-remove onClick={() => change((b) => remove(b, card.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Board_ as Board };

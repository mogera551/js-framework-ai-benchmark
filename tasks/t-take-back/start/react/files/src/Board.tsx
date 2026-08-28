// The board for react.
import { useState } from 'react';
import { add, empty, remove, rename, turn, type Board } from './lib/board';

export function Board_() {
  const [board, setBoard] = useState<Board>(empty());
  const [fresh, setFresh] = useState('');

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={() => setBoard((was) => add(was, fresh))}>Add</button>
      <span data-status></span>
      <ul>
        {board.cards.map((card) => (
          <li key={card.id} data-card>
            <span data-text>{card.text}</span>
            {card.over && <span data-over>turned</span>}
            <button data-rename onClick={() => setBoard((was) => rename(was, card.id, fresh))}>Rename</button>
            <button data-turn onClick={() => setBoard((was) => turn(was, card.id))}>Turn</button>
            <button data-remove onClick={() => setBoard((was) => remove(was, card.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Board_ as Board };

// The reference implementation of t-find-rows for react.
//
// The filter shows the rows it kept, exactly as they are. A row keeps its own
// id whether it is on screen or not, so narrowing the list removes nodes and
// moves the rest, and a box somebody ticked is still ticked.
import { useState } from 'react';
import { BIRDS } from './birds';

export function FindRows() {
  const [needle, setNeedle] = useState('');

  const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle.toLowerCase()));
  const shown = kept;

  return (
    <div data-app>
      <input data-search value={needle} onChange={(e) => setNeedle(e.target.value)} />
      <ul>
        {shown.map((bird) => (
          <li key={bird.id} data-row>
            <span data-name>{bird.name}</span>
            <input data-pick type="checkbox" />
          </li>
        ))}
      </ul>
    </div>
  );
}

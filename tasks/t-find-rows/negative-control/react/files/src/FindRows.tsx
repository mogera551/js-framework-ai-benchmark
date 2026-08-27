// NOT A DELIVERABLE. The negative control for t-find-rows in react: THE FILTER
// RE-NUMBERS WHAT IT KEPT, and nothing else is changed. Narrowing the list
// moves the surviving rows up, so their numbers change, so their ids change, so
// every one of them is thrown away and made again — several times a second,
// while somebody is typing. The tick goes with them. That is
// n-list-row-interaction-lost exactly.
import { useState } from 'react';
import { BIRDS } from './birds';

export function FindRows() {
  const [needle, setNeedle] = useState('');

  const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle.toLowerCase()));
  const shown = kept.map((b, i) => ({ ...b, id: `row-${i}` }));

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

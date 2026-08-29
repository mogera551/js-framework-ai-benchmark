// One row of t-show-detail. It holds its own open/closed state, which is why
// which row the framework decides this instance is matters.
import { useState } from 'react';
import type { Item } from './items';

export function Row({ item, onToggle }: { item: Item; onToggle: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <li data-row>
      <span data-text>{item.text}</span>
      <button data-toggle onClick={onToggle}>Done</button>
      <button data-open onClick={() => setOpen(!open)}>Open</button>
      {open && <span data-detail>{item.text} in full</span>}
    </li>
  );
}

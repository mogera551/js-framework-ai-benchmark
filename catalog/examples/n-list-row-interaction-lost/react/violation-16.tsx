// VIOLATION 16 of n-list-row-interaction-lost — the rows are painted by hand into a container that is emptied first.
// The change throws the row that was holding the focus away and builds a new
// one, so the interaction the row was holding goes with it.
import { useEffect, useRef } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const box = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = box.current;
    if (!ul) return;
    ul.textContent = '';                       // and everything the rows held with it
    for (const item of items) {
      const li = document.createElement('li');
      const input = document.createElement('input');
      input.setAttribute('data-field', '');
      input.setAttribute('data-for', item.id);
      input.setAttribute('data-variant', '16');
      li.appendChild(input);
      ul.appendChild(li);
    }
  }, [items]);

  return <ul ref={box} />;
}

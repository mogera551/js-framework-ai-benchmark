// VIOLATION 16 of n-list-row-interaction-lost (solid) — the rows are painted by hand into a container that is emptied first.
// The change throws the row that was holding the focus away and builds a new
// one, so the interaction the row was holding goes with it.
import { createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

export type Item = { id: string; label: string };

const build = (item: Item): HTMLLIElement => {
  const li = document.createElement('li');
  const input = document.createElement('input');
  input.setAttribute('data-field', '');
  input.setAttribute('data-for', item.id);
  input.setAttribute('data-variant', '16');
  li.appendChild(input);
  return li;
};

export function List(props: { items: Item[] }): JSX.Element {
  let box!: HTMLUListElement;

  createEffect(() => {
    const list = props.items;
    box.textContent = '';                  // and everything the rows held with it
    for (const item of list) box.appendChild(build(item));
  });

  return <ul ref={box} />;
}

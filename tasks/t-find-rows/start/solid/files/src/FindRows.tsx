// The starting tree of t-find-rows for solid - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the four birds and their boxes, with no
// way to search. It builds, and it fails the core acceptance set.
import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { BIRDS } from './birds';

export function FindRows(): JSX.Element {
  const shown = () => BIRDS;

  return (
    <div data-app>
      <ul>
        <For each={shown()}>{(bird) => (
          <li data-row>
            <span data-name>{bird.name}</span>
            <input data-pick type="checkbox" />
          </li>
        )}</For>
      </ul>
    </div>
  );
}

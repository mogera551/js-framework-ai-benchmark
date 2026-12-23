// The reference implementation of t-member-table for solid.
import { createMemo, createSignal, For, Show } from 'solid-js';
import { MEMBERS } from './lib/members';

type Column = 'name' | 'town' | 'joined';
const COLUMNS: [Column, string][] = [['name', 'Name'], ['town', 'Town'], ['joined', 'Joined']];

export function MemberTable() {
  const [typed, setTyped] = createSignal('');
  const [sorting, setSorting] = createSignal<{ by: Column; down: boolean } | null>(null);

  const sort = (by: Column) => setSorting((was) => ({ by, down: was?.by === by && !was.down }));

  const shown = createMemo(() => {
    const wanted = typed().trim().toLowerCase();
    const found = MEMBERS.filter((m) => m.name.toLowerCase().includes(wanted) || m.town.toLowerCase().includes(wanted));
    const s = sorting();
    return s ? found.sort((a, b) => (a[s.by] < b[s.by] ? -1 : a[s.by] > b[s.by] ? 1 : 0) * (s.down ? -1 : 1)) : found;
  });

  return (
    <div data-app>
      <input data-search value={typed()} onInput={(e) => setTyped(e.currentTarget.value)} />
      <table>
        <thead>
          <tr>
            <For each={COLUMNS}>{([column, title]) => (
              <th>
                <button data-heading={column} onClick={() => sort(column)}>
                  {title} <span data-way>{sorting()?.by !== column ? '' : sorting()?.down ? 'down' : 'up'}</span>
                </button>
              </th>
            )}</For>
          </tr>
        </thead>
        <tbody>
          <For each={shown()}>{(m) => (
            <tr data-member>
              <td data-name>{m.name}</td>
              <td data-town>{m.town}</td>
              <td data-joined>{m.joined}</td>
            </tr>
          )}</For>
        </tbody>
      </table>
      <p data-count>{`${shown().length} of ${MEMBERS.length} members`}</p>
      <Show when={shown().length === 0}><p data-none>no member matches</p></Show>
    </div>
  );
}

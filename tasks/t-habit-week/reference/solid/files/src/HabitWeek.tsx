// The reference implementation of t-habit-week for solid.
import { createSignal, For, Index } from 'solid-js';
import { added, bestRun, cleared, done, parse, turned, type Habit } from './lib/habits';
import { read, write } from './lib/store';

export function HabitWeek() {
  const kept = parse(read());
  const [habits, setHabits] = createSignal<Habit[]>(kept ?? []);
  const [name, setName] = createSignal('');

  const keep = (next: Habit[]) => {
    setHabits(next);
    write(JSON.stringify(next));
  };

  const add = () => {
    if (name().trim() === '') return;
    keep(added(habits(), name().trim()));
    setName('');
  };

  return (
    <div data-app>
      <input data-new-habit value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-new-week onClick={() => keep(cleared(habits()))}>New week</button>
      <p data-said>{kept === null ? 'the habits could not be read' : ''}</p>
      <ul>
        <Index each={habits()}>{(h) => (
          <li data-habit>
            <span data-habit-name>{h().name}</span>
            <For each={[0, 1, 2, 3, 4, 5, 6]}>{(i) => <input type="checkbox" data-day checked={h().days[i]} onChange={() => keep(turned(habits(), h().id, i))} />}</For>
            <span data-done>{done(h())}</span> <span data-run>{bestRun(h())}</span>
            <button data-drop onClick={() => keep(habits().filter((x) => x.id !== h().id))}>Drop</button>
          </li>
        )}</Index>
      </ul>
    </div>
  );
}

// The reference implementation of t-habit-week for react.
import { useState } from 'react';
import { added, bestRun, cleared, done, parse, turned, type Habit } from './lib/habits';
import { read, write } from './lib/store';

export function HabitWeek() {
  const [kept] = useState(() => parse(read()));
  const [habits, setHabits] = useState<Habit[]>(kept ?? []);
  const [name, setName] = useState('');

  const keep = (next: Habit[]) => {
    setHabits(next);
    write(JSON.stringify(next));
  };

  const add = () => {
    if (name.trim() === '') return;
    keep(added(habits, name.trim()));
    setName('');
  };

  return (
    <div data-app>
      <input data-new-habit value={name} onChange={(e) => setName(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-new-week onClick={() => keep(cleared(habits))}>New week</button>
      <p data-said>{kept === null ? 'the habits could not be read' : ''}</p>
      <ul>
        {habits.map((h) => (
          <li key={h.id} data-habit>
            <span data-habit-name>{h.name}</span>
            {h.days.map((d, i) => <input key={i} type="checkbox" data-day checked={d} onChange={() => keep(turned(habits, h.id, i))} />)}
            <span data-done>{done(h)}</span> <span data-run>{bestRun(h)}</span>
            <button data-drop onClick={() => keep(habits.filter((x) => x.id !== h.id))}>Drop</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

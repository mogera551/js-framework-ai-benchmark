// The workshop's week on one page: each day with its jobs, in the order they are to be done.
import { createSignal, For, Show } from 'solid-js';
import { inOrder, made, matches, moves, onDay, parse, serialise, takenBack, type Change, type Job } from './lib/jobs';
import { read, write } from './lib/store';
import { DAYS, ROOM, SHUT, dayAfter, type Day } from './lib/week';

const tally = (did: number, what: string, left: number) => `${did} ${what}${left > 0 ? `, ${left} left` : ''}`;

export function WeekBoard() {
  const [jobs, setJobs] = createSignal<Job[]>(parse(read()));
  const [chosen, setChosen] = createSignal<string[]>([]);
  const [find, setFind] = createSignal('');
  const [past, setPast] = createSignal<Change[][]>([]);
  const [log, setLog] = createSignal<string[]>([]);
  const [said, setSaid] = createSignal('');

  const keep = (next: Job[]) => {
    setJobs(next);
    write(serialise(next));
  };

  // One press is one change, however many jobs it touches: Undo takes back the whole of
  // it. A press that changes nothing leaves nothing to take back.
  const change = (changes: Change[], lines: string[]) => {
    if (changes.length === 0) return;
    keep(made(jobs(), changes));
    setPast([...past(), changes]);
    setLog([...log(), ...lines]);
  };

  const undo = () => {
    const last = past().at(-1);
    if (!last) return;
    keep(takenBack(jobs(), last));
    setPast(past().slice(0, -1));
    setLog([...log(), 'taken back']);
    setSaid('taken back');
  };

  const finish = (job: Job) => {
    change([{ id: job.id, was: { state: job.state }, is: { state: 'done' } }], [`${job.title}: done`]);
    setSaid(`${job.title} done`);
  };

  const putOff = (job: Job) => {
    const to = dayAfter(job.day);
    if (to === null) return;
    const there = onDay(jobs(), to);
    if (there.length >= ROOM) {
      setSaid(`${to} is full`);
      return;
    }
    change([
      { id: job.id, was: { day: job.day, place: job.place, late: job.late }, is: { day: to, place: there.length + 1, late: job.late + 1 } },
      ...onDay(jobs(), job.day).filter((j) => j.place > job.place).map((j) => ({ id: j.id, was: { place: j.place }, is: { place: j.place - 1 } })),
    ], [`${job.title}: ${job.day} to ${to}`]);
    setSaid(`${job.title} put off to ${to}`);
  };

  // A button that works on many jobs works on what can be seen: a job the search hides
  // is left as it is, chosen or not. It says how many it did and how many it had to
  // leave; a job that is so already is neither.
  const finishChosen = () => {
    const mine = inOrder(jobs()).filter((j) => chosen().includes(j.id) && matches(j, find()) && j.state !== 'done');
    const able = mine.filter((j) => j.state === 'open');
    change(able.map((j) => ({ id: j.id, was: { state: j.state }, is: { state: 'done' } })), able.map((j) => `${j.title}: done`));
    // What it did is no longer chosen. What it left still is.
    setChosen(chosen().filter((id) => !able.some((j) => j.id === id)));
    setSaid(tally(able.length, 'done', mine.length - able.length));
  };

  const move = (to: Map<string, Day>) =>
    change(moves(jobs(), to), inOrder(jobs()).filter((j) => to.has(j.id)).map((j) => `${j.title}: ${j.day} to ${to.get(j.id)}`));

  const bring = (day: Day) => {
    const mine = inOrder(jobs()).filter((j) => chosen().includes(j.id) && matches(j, find()) && j.day !== day);
    const able = mine.filter((j) => j.state === 'open').slice(0, Math.max(0, ROOM - onDay(jobs(), day).length));
    move(new Map(able.map((j) => [j.id, day])));
    setChosen(chosen().filter((id) => !able.some((j) => j.id === id)));
    setSaid(tally(able.length, `to ${day}`, mine.length - able.length));
  };

  const clearDay = (day: Day) => {
    const mine = onDay(jobs(), day).filter((j) => matches(j, find()));
    const room = new Map(DAYS.map((d) => [d, SHUT.includes(d) ? 0 : ROOM - onDay(jobs(), d).length]));
    const to = new Map<string, Day>();
    for (const j of mine.filter((m) => m.state === 'open')) {
      const next = DAYS.slice(DAYS.indexOf(day) + 1).find((d) => room.get(d)! > 0);
      if (!next) break;
      to.set(j.id, next);
      room.set(next, room.get(next)! - 1);
    }
    move(to);
    setChosen(chosen().filter((id) => !to.has(id)));
    setSaid(tally(to.size, 'moved on', mine.length - to.size));
  };

  const choose = (id: string) => setChosen(chosen().includes(id) ? chosen().filter((c) => c !== id) : [...chosen(), id]);

  return (
    <div data-app>
      <input data-find value={find()} onInput={(e) => setFind(e.currentTarget.value)} />
      <button data-finish-chosen onClick={finishChosen}>Finish chosen</button>
      <button data-undo disabled={past().length === 0} onClick={undo}>Undo</button>
      <p data-said>{said()}</p>
      <For each={DAYS}>{(day) => (
        <section data-day>
          <h2 data-day-name>{day}</h2>
          <p data-room>{SHUT.includes(day) ? 'shut' : `room for ${ROOM - onDay(jobs(), day).length}`}</p>
          <button data-bring disabled={SHUT.includes(day)} onClick={() => bring(day)}>Bring here</button>
          <button data-clear onClick={() => clearDay(day)}>Clear</button>
          <ol>
            <For each={onDay(jobs(), day).filter((j) => matches(j, find()))}>{(j) => (
              <li data-job>
                <input type="checkbox" data-choose checked={chosen().includes(j.id)} onChange={() => choose(j.id)} />
                <span data-title>{j.title}</span>
                <span data-state>{j.state}</span>
                <Show when={j.late >= 3}><strong data-call>call the customer</strong></Show>
                <button data-finish disabled={j.state !== 'open'} onClick={() => finish(j)}>Done</button>
                <button data-put-off disabled={j.state !== 'open' || dayAfter(day) === null} onClick={() => putOff(j)}>Put off</button>
              </li>
            )}</For>
          </ol>
        </section>
      )}</For>
      <ul>
        <For each={log()}>{(line) => <li data-log>{line}</li>}</For>
      </ul>
    </div>
  );
}

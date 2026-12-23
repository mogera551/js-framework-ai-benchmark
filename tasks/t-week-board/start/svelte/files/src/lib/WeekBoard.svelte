<!-- The workshop's week on one page: each day with its jobs, in the order they are to be done. -->
<script lang="ts">
  import { inOrder, made, matches, onDay, parse, serialise, takenBack, type Change, type Job } from './jobs';
  import { read, write } from './store';
  import { DAYS, ROOM, SHUT, dayAfter } from './week';

  let jobs = $state.raw<Job[]>(parse(read()));
  let chosen = $state<string[]>([]);
  let find = $state('');
  let past = $state.raw<Change[][]>([]);
  let log = $state<string[]>([]);
  let said = $state('');

  const tally = (did: number, what: string, left: number) => `${did} ${what}${left > 0 ? `, ${left} left` : ''}`;

  const keep = (next: Job[]) => {
    jobs = next;
    write(serialise(next));
  };

  // One press is one change, however many jobs it touches: Undo takes back the whole of
  // it. A press that changes nothing leaves nothing to take back.
  const change = (changes: Change[], lines: string[]) => {
    if (changes.length === 0) return;
    keep(made(jobs, changes));
    past = [...past, changes];
    log.push(...lines);
  };

  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    keep(takenBack(jobs, last));
    past = past.slice(0, -1);
    log.push('taken back');
    said = 'taken back';
  };

  const finish = (job: Job) => {
    change([{ id: job.id, was: { state: job.state }, is: { state: 'done' } }], [`${job.title}: done`]);
    said = `${job.title} done`;
  };

  const putOff = (job: Job) => {
    const to = dayAfter(job.day);
    if (to === null) return;
    const there = onDay(jobs, to);
    if (there.length >= ROOM) {
      said = `${to} is full`;
      return;
    }
    change([
      { id: job.id, was: { day: job.day, place: job.place, late: job.late }, is: { day: to, place: there.length + 1, late: job.late + 1 } },
      ...onDay(jobs, job.day).filter((j) => j.place > job.place).map((j) => ({ id: j.id, was: { place: j.place }, is: { place: j.place - 1 } })),
    ], [`${job.title}: ${job.day} to ${to}`]);
    said = `${job.title} put off to ${to}`;
  };

  // A button that works on many jobs works on what can be seen: a job the search hides
  // is left as it is, chosen or not. It says how many it did and how many it had to
  // leave; a job that is so already is neither.
  const finishChosen = () => {
    const mine = inOrder(jobs).filter((j) => chosen.includes(j.id) && matches(j, find) && j.state !== 'done');
    const able = mine.filter((j) => j.state === 'open');
    change(able.map((j) => ({ id: j.id, was: { state: j.state }, is: { state: 'done' } })), able.map((j) => `${j.title}: done`));
    // What it did is no longer chosen. What it left still is.
    chosen = chosen.filter((id) => !able.some((j) => j.id === id));
    said = tally(able.length, 'done', mine.length - able.length);
  };
</script>

<div data-app>
  <input data-find bind:value={find} />
  <button data-finish-chosen onclick={finishChosen}>Finish chosen</button>
  <button data-undo disabled={past.length === 0} onclick={undo}>Undo</button>
  <p data-said>{said}</p>
  {#each DAYS as day (day)}
    <section data-day>
      <h2 data-day-name>{day}</h2>
      <p data-room>{SHUT.includes(day) ? 'shut' : `room for ${ROOM - onDay(jobs, day).length}`}</p>
      <ol>
        {#each onDay(jobs, day).filter((j) => matches(j, find)) as j (j.id)}
          <li data-job>
            <input type="checkbox" data-choose value={j.id} bind:group={chosen} />
            <span data-title>{j.title}</span>
            <span data-state>{j.state}</span>
            {#if j.late >= 3}<strong data-call>call the customer</strong>{/if}
            <button data-finish disabled={j.state !== 'open'} onclick={() => finish(j)}>Done</button>
            <button data-put-off disabled={j.state !== 'open' || dayAfter(day) === null} onclick={() => putOff(j)}>Put off</button>
          </li>
        {/each}
      </ol>
    </section>
  {/each}
  <ul>
    {#each log as line, i (i)}
      <li data-log>{line}</li>
    {/each}
  </ul>
</div>

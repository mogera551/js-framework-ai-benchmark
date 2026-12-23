<!-- The workshop's week on one page: each day with its jobs, in the order they are to be done. -->
<script setup lang="ts">
import { ref } from 'vue';
import { inOrder, made, matches, moves, onDay, parse, serialise, takenBack, type Change, type Job } from './lib/jobs';
import { read, write } from './lib/store';
import { DAYS, ROOM, SHUT, dayAfter, type Day } from './lib/week';

const jobs = ref<Job[]>(parse(read()));
const chosen = ref<string[]>([]);
const find = ref('');
const past = ref<Change[][]>([]);
const log = ref<string[]>([]);
const said = ref('');

const tally = (did: number, what: string, left: number) => `${did} ${what}${left > 0 ? `, ${left} left` : ''}`;

const keep = (next: Job[]) => {
  jobs.value = next;
  write(serialise(next));
};

// One press is one change, however many jobs it touches: Undo takes back the whole of
// it. A press that changes nothing leaves nothing to take back.
const change = (changes: Change[], lines: string[]) => {
  if (changes.length === 0) return;
  keep(made(jobs.value, changes));
  past.value.push(changes);
  log.value.push(...lines);
};

const undo = () => {
  const last = past.value.pop();
  if (!last) return;
  keep(takenBack(jobs.value, last));
  log.value.push('taken back');
  said.value = 'taken back';
};

const finish = (job: Job) => {
  change([{ id: job.id, was: { state: job.state }, is: { state: 'done' } }], [`${job.title}: done`]);
  said.value = `${job.title} done`;
};

const putOff = (job: Job) => {
  const to = dayAfter(job.day);
  if (to === null) return;
  const there = onDay(jobs.value, to);
  if (there.length >= ROOM) {
    said.value = `${to} is full`;
    return;
  }
  change([
    { id: job.id, was: { day: job.day, place: job.place, late: job.late }, is: { day: to, place: there.length + 1, late: job.late + 1 } },
    ...onDay(jobs.value, job.day).filter((j) => j.place > job.place).map((j) => ({ id: j.id, was: { place: j.place }, is: { place: j.place - 1 } })),
  ], [`${job.title}: ${job.day} to ${to}`]);
  said.value = `${job.title} put off to ${to}`;
};

// A button that works on many jobs works on what can be seen: a job the search hides
// is left as it is, chosen or not. It says how many it did and how many it had to
// leave; a job that is so already is neither.
const finishChosen = () => {
  const mine = inOrder(jobs.value).filter((j) => chosen.value.includes(j.id) && matches(j, find.value) && j.state !== 'done');
  const able = mine.filter((j) => j.state === 'open');
  change(able.map((j) => ({ id: j.id, was: { state: j.state }, is: { state: 'done' } })), able.map((j) => `${j.title}: done`));
  // What it did is no longer chosen. What it left still is.
  chosen.value = chosen.value.filter((id) => !able.some((j) => j.id === id));
  said.value = tally(able.length, 'done', mine.length - able.length);
};

const move = (to: Map<string, Day>) =>
  change(moves(jobs.value, to), inOrder(jobs.value).filter((j) => to.has(j.id)).map((j) => `${j.title}: ${j.day} to ${to.get(j.id)}`));

const bring = (day: Day) => {
  const mine = inOrder(jobs.value).filter((j) => chosen.value.includes(j.id) && matches(j, find.value) && j.day !== day);
  const able = mine.filter((j) => j.state === 'open').slice(0, Math.max(0, ROOM - onDay(jobs.value, day).length));
  move(new Map(able.map((j) => [j.id, day])));
  chosen.value = chosen.value.filter((id) => !able.some((j) => j.id === id));
  said.value = tally(able.length, `to ${day}`, mine.length - able.length);
};

const clearDay = (day: Day) => {
  const mine = onDay(jobs.value, day).filter((j) => matches(j, find.value));
  const room = new Map(DAYS.map((d) => [d, SHUT.includes(d) ? 0 : ROOM - onDay(jobs.value, d).length]));
  const to = new Map<string, Day>();
  for (const j of mine.filter((m) => m.state === 'open')) {
    const next = DAYS.slice(DAYS.indexOf(day) + 1).find((d) => room.get(d)! > 0);
    if (!next) break;
    to.set(j.id, next);
    room.set(next, room.get(next)! - 1);
  }
  move(to);
  chosen.value = chosen.value.filter((id) => !to.has(id));
  said.value = tally(to.size, 'moved on', mine.length - to.size);
};
</script>

<template>
  <div data-app>
    <input data-find v-model="find" />
    <button data-finish-chosen @click="finishChosen">Finish chosen</button>
    <button data-undo :disabled="past.length === 0" @click="undo">Undo</button>
    <p data-said>{{ said }}</p>
    <section v-for="day in DAYS" :key="day" data-day>
      <h2 data-day-name>{{ day }}</h2>
      <p data-room>{{ SHUT.includes(day) ? 'shut' : `room for ${ROOM - onDay(jobs, day).length}` }}</p>
      <button data-bring :disabled="SHUT.includes(day)" @click="bring(day)">Bring here</button>
      <button data-clear @click="clearDay(day)">Clear</button>
      <ol>
        <li v-for="j in onDay(jobs, day).filter((j) => matches(j, find))" :key="j.id" data-job>
          <input type="checkbox" data-choose :value="j.id" v-model="chosen" />
          <span data-title>{{ j.title }}</span>
          <span data-state>{{ j.state }}</span>
          <strong v-if="j.late >= 3" data-call>call the customer</strong>
          <button data-finish :disabled="j.state !== 'open'" @click="finish(j)">Done</button>
          <button data-put-off :disabled="j.state !== 'open' || dayAfter(day) === null" @click="putOff(j)">Put off</button>
        </li>
      </ol>
    </section>
    <ul>
      <li v-for="(line, i) in log" :key="i" data-log>{{ line }}</li>
    </ul>
  </div>
</template>

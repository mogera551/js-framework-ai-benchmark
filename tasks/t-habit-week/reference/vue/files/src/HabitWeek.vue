<!-- The reference implementation of t-habit-week for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { added, bestRun, cleared, done, parse, turned, type Habit } from './lib/habits';
import { read, write } from './lib/store';

const kept = parse(read());
const habits = ref<Habit[]>(kept ?? []);
const name = ref('');

const keep = (next: Habit[]) => {
  habits.value = next;
  write(JSON.stringify(next));
};

const add = () => {
  if (name.value.trim() === '') return;
  keep(added(habits.value, name.value.trim()));
  name.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new-habit v-model="name" />
    <button data-add @click="add">Add</button>
    <button data-new-week @click="keep(cleared(habits))">New week</button>
    <p data-said>{{ kept === null ? 'the habits could not be read' : '' }}</p>
    <ul>
      <li v-for="h in habits" :key="h.id" data-habit>
        <span data-habit-name>{{ h.name }}</span>
        <input v-for="(d, i) in h.days" :key="i" type="checkbox" data-day :checked="d" @change="keep(turned(habits, h.id, i))" />
        <span data-done>{{ done(h) }}</span> <span data-run>{{ bestRun(h) }}</span>
        <button data-drop @click="keep(habits.filter((x) => x.id !== h.id))">Drop</button>
      </li>
    </ul>
  </div>
</template>

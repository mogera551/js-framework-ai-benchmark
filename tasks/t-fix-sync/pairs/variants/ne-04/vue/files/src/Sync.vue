<!-- The jobs page for vue. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { add, left, toggle, type Job } from './lib/jobs';
import { load, save } from './lib/sync';

const jobs = ref<Job[]>([]);
const fresh = ref('');
const status = ref('ready');
const remaining = ref(0);

onMounted(() => {
  const held = load();
  if (held === null) { status.value = 'the saved jobs could not be read'; return; }
  jobs.value = held;
  remaining.value = left(held).length;
  status.value = 'ready';
});

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const put = () => {
  const next = add(jobs.value, fresh.value);
  jobs.value = next;
  remaining.value = left(next).length;
  fresh.value = '';
};

const mark = (id: string) => {
  const next = toggle(jobs.value, id);
  jobs.value = next;
  remaining.value = left(next).length;
};

const keep = () => { save(jobs.value); status.value = 'saved'; };
const count = () => { remaining.value = left(jobs.value).length; };
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="put">Add</button>
    <button data-save @click="keep">Save</button>
    <button data-count @click="count">Count</button>
    <span data-left>{{ remaining }}</span>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-row v-for="job in jobs" :key="job.id">
        <span data-text>{{ job.text }}</span>
        <span data-done v-if="job.done">done</span>
        <button data-toggle @click="mark(job.id)">Done</button>
      </li>
    </ul>
  </div>
</template>

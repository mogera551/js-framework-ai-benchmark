<!-- NOT A DELIVERABLE. The negative control for t-row-feed in vue: the
     effect that subscribes throws away the undo function, so every subscription
     outlives the detail it was made for. That is
     n-subscription-outlives-view exactly. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { pulse, subscribe } from './lib/feed';

type Row = { id: number; name: string };

const rows = ref<Row[]>([]);
const picked = ref<number | null>(null);
const fresh = ref('');
const tally = ref(0);
let nextId = 1;

const pickedRow = computed(() => rows.value.find((r) => r.id === picked.value) ?? null);

watch(picked, (id) => {
  if (id === null) return;
  subscribe(() => { tally.value += 1; });
});

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const add = () => {
  if (!fresh.value.trim()) return;
  rows.value = [...rows.value, { id: nextId++, name: fresh.value }];
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="add">Add</button>
    <button data-pulse @click="pulse()">Pulse</button>
    <ul>
      <li data-row v-for="row in rows" :key="row.id">
        <button data-pick @click="picked = row.id">{{ row.name }}</button>
      </li>
    </ul>
    <span data-count>{{ tally }}</span>
    <div data-detail v-if="pickedRow">
      <span data-name>{{ pickedRow.name }}</span>
      <button data-close @click="picked = null">Close</button>
    </div>
  </div>
</template>

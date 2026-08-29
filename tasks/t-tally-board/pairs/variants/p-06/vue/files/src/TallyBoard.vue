<!-- The reference implementation of t-tally-board for vue.

     Every change to the board goes through src/lib/tally.ts, which is where the
     task's logic is. The component holds the list and renders it. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { START, bump, reset, total, type Tally } from './lib/tally';

const tallies = ref<Tally[]>(START);
const sum = computed(() => total(tallies.value));

const count = (id: string) => { tallies.value = bump(tallies.value, id); };
const startAgain = () => { tallies.value = reset(tallies.value); };
</script>

<template>
  <div data-app>
    <ul>
      <li data-row v-for="tally in tallies" :key="tally.id">
        <span data-label>{{ tally.label }}</span>
        <span data-count>{{ tally.count }}</span>
        <button data-bump @click="count(tally.id)">Count</button>
      </li>
    </ul>
    <span data-total>{{ sum }}</span>
    <button data-reset @click="startAgain">Start again</button>
  </div>
</template>

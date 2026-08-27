<!-- NOT A DELIVERABLE. The negative control for t-drop-first in vue: the rows
     are identified by their POSITION (:key="i") and nothing else is changed. The
     framework is told the second row is still the second row after the first word
     goes, so it keeps the second box where it is and changes the word beside it.
     What was written beside Beta ends up beside Gamma. That is
     n-list-row-state-follows-wrong-row exactly. -->
<script setup lang="ts">
import { ref } from 'vue';

const words = ref<string[]>(['Alpha', 'Beta', 'Gamma']);

const dropFirst = () => { words.value = words.value.slice(1); };
</script>

<template>
  <div data-app>
    <button data-drop @click="dropFirst">Drop first</button>
    <ul>
      <li data-row v-for="(word, i) in words" :key="i">
        <span data-word>{{ word }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>

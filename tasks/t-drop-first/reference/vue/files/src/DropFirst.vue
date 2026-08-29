<!-- The reference implementation of t-drop-first for vue.
     The rows are identified by the word itself (:key="word"), so when the first word
     goes the framework keeps each remaining row where it is — box and all — and
     what was written stays beside the word it was written beside. -->
<script setup lang="ts">
import { ref } from 'vue';

const words = ref<string[]>(['Alpha', 'Beta', 'Gamma']);

const dropFirst = () => { words.value = words.value.slice(1); };
</script>

<template>
  <div data-app>
    <button data-drop @click="dropFirst">Drop first</button>
    <ul>
      <li data-row v-for="(word, i) in words" :key="word">
        <span data-word>{{ word }}</span>
        <input data-note />
      </li>
    </ul>
  </div>
</template>

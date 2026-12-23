<!-- A list of songs, played one after another. -->
<script setup lang="ts">
import { ref } from 'vue';
import { SONGS } from './lib/songs';

const at = ref<number | null>(null);

const next = () => {
  if (at.value !== null) at.value = at.value + 1 < SONGS.length ? at.value + 1 : null;
};
</script>

<template>
  <div data-app>
    <p data-now>{{ at === null ? '' : SONGS[at]?.title }}</p>
    <button data-next @click="next">Next</button>
    <ol>
      <li v-for="(s, i) in SONGS" :key="s.id" data-song>
        <span data-title>{{ s.title }}</span> <span data-mark>{{ i === at ? 'playing' : '' }}</span>
        <button data-play @click="at = i">Play</button>
      </li>
    </ol>
  </div>
</template>

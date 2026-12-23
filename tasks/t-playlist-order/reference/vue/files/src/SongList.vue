<!-- A list of songs, played one after another, that can be changed while it plays. -->
<script setup lang="ts">
import { ref } from 'vue';
import { after, moved, SONGS } from './lib/songs';

const songs = ref(SONGS);
const playing = ref<string | null>(null);
const repeated = ref(false);

const next = () => {
  if (playing.value !== null) playing.value = after(songs.value, playing.value, repeated.value);
};

const takeOut = (id: string) => {
  if (id === playing.value) {
    const then = after(songs.value, id, repeated.value);
    playing.value = then === id ? null : then;
  }
  songs.value = songs.value.filter((s) => s.id !== id);
};
</script>

<template>
  <div data-app>
    <p data-now>{{ songs.find((s) => s.id === playing)?.title }}</p>
    <button data-next @click="next">Next</button>
    <button data-repeat @click="repeated = !repeated">Repeat</button> <span data-repeating>{{ repeated ? 'on' : 'off' }}</span>
    <ol>
      <li v-for="s in songs" :key="s.id" data-song>
        <span data-title>{{ s.title }}</span> <span data-mark>{{ s.id === playing ? 'playing' : '' }}</span>
        <button data-play @click="playing = s.id">Play</button>
        <button data-up @click="songs = moved(songs, s.id, -1)">Move up</button>
        <button data-down @click="songs = moved(songs, s.id, 1)">Move down</button>
        <button data-take-out @click="takeOut(s.id)">Take out</button>
      </li>
    </ol>
  </div>
</template>

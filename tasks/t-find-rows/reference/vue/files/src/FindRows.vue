<!-- The reference implementation of t-find-rows for vue.
     The filter shows the rows it kept, exactly as they are. A row keeps its own
     id whether it is on screen or not, so narrowing the list removes nodes and
     moves the rest, and a box somebody ticked is still ticked. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { BIRDS } from './birds';

const needle = ref('');
const shown = computed(() => {
  const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle.value.toLowerCase()));
  return kept;
});

const write = (e: Event) => { needle.value = (e.target as HTMLInputElement).value; };
</script>

<template>
  <div data-app>
    <input data-search :value="needle" @input="write" />
    <ul>
      <li data-row v-for="bird in shown" :key="bird.id">
        <span data-name>{{ bird.name }}</span>
        <input data-pick type="checkbox" />
      </li>
    </ul>
  </div>
</template>

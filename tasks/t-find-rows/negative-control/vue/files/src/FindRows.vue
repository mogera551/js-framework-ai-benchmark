<!-- NOT A DELIVERABLE. The negative control for t-find-rows in vue: THE FILTER
     RE-NUMBERS WHAT IT KEPT, and nothing else is changed. Narrowing the list
     moves the surviving rows up, so their numbers change, so their ids change, so
     every one of them is thrown away and made again — several times a second,
     while somebody is typing. The tick goes with them. That is
     n-list-row-interaction-lost exactly. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { BIRDS } from './birds';

const needle = ref('');
const shown = computed(() => {
  const kept = BIRDS.filter((b) => b.name.toLowerCase().includes(needle.value.toLowerCase()));
  return kept.map((b, i) => ({ ...b, id: `row-${i}` }));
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

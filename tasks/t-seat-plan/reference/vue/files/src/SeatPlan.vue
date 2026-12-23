<!-- The reference implementation of t-seat-plan for vue. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { HALL } from './lib/hall';

const taken = ref(HALL.filter((s) => s.taken).map((s) => s.id));
const picked = ref<string[]>([]);
const said = ref('');
const picks = computed(() => HALL.filter((s) => picked.value.includes(s.id)));
const cost = computed(() => picks.value.reduce((sum, s) => sum + s.price, 0));

const press = (id: string) => {
  if (taken.value.includes(id)) return;
  if (picked.value.includes(id)) picked.value = picked.value.filter((p) => p !== id);
  else if (picked.value.length === 4) {
    said.value = 'four seats at most';
    return;
  } else picked.value = [...picked.value, id];
  said.value = '';
};

const book = () => {
  const count = picked.value.length;
  if (count === 0) return;
  taken.value = [...taken.value, ...picked.value];
  picked.value = [];
  said.value = count === 1 ? '1 seat booked' : `${count} seats booked`;
};
</script>

<template>
  <div data-app>
    <button v-for="s in HALL" :key="s.id" data-seat @click="press(s.id)">
      <span data-seat-name>{{ s.id }}</span>
      <span data-seat-state>{{ taken.includes(s.id) ? 'taken' : picked.includes(s.id) ? 'picked' : 'free' }}</span>
    </button>
    <ul>
      <li v-for="s in picks" :key="s.id" data-pick>{{ s.id }}</li>
    </ul>
    <p>Cost <span data-cost>{{ cost }}</span></p>
    <button data-book @click="book">Book</button>
    <p data-said>{{ said }}</p>
  </div>
</template>

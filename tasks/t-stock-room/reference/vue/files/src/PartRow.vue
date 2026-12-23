<script setup lang="ts">
import { ref } from 'vue';
import type { Row, StockRoomAhead } from './lib/ahead';

const props = defineProps<{ row: Row; room: StockRoomAhead }>();
const name = ref('');

const renamePart = () => {
  const typed = name.value.trim();
  if (typed === '') return;
  name.value = '';
  props.room.rename(props.row, typed);
};
</script>

<template>
  <li data-part>
    <span data-name>{{ row.name }}</span>
    <span data-count>{{ row.count }}</span>
    <button data-more @click="room.put(row, 1)">One more</button>
    <button data-less :disabled="row.count === 0" @click="room.put(row, -1)">One less</button>
    <input data-name-field v-model="name" />
    <button data-rename @click="renamePart">Rename</button>
    <button data-remove @click="room.remove(row)">Remove</button>
  </li>
</template>

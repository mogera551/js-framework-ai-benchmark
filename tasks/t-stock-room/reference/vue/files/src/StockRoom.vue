<!-- The stock room's parts on one page. Every change shows at once; what the page shows
     while its answers are on their way is src/lib/ahead.ts's to say. -->
<script setup lang="ts">
import { onUnmounted, ref, shallowRef } from 'vue';
import PartRow from './PartRow.vue';
import { stockRoom } from './lib/ahead';

const room = stockRoom();
const view = shallowRef(room.view());
const name = ref('');
onUnmounted(room.hear(() => { view.value = room.view(); }));
room.read();

const addPart = () => {
  const typed = name.value.trim();
  if (typed === '') return;
  name.value = '';
  room.add(typed);
};
</script>

<template>
  <div data-app>
    <input data-new-name v-model="name" />
    <button data-add @click="addPart">Add</button>
    <button data-read @click="room.read">Read again</button>
    <p data-said>{{ view.said }}</p>
    <p data-waiting>{{ view.waiting }}</p>
    <p data-total>{{ view.rows.reduce((sum, r) => sum + r.count, 0) }} in stock</p>
    <ul>
      <PartRow v-for="r in view.rows" :key="r.key" :row="r" :room="room" />
    </ul>
  </div>
</template>

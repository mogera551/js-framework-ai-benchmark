<!-- The stock room's parts on one page. A change is asked of the stock room, the page is
     held until the answer has come, and the list is then read again. -->
<script setup lang="ts">
import { ref } from 'vue';
import PartRow from './PartRow.vue';
import { add, list, type Part } from './lib/api';

const parts = ref<Part[]>([]);
const held = ref(true);
const said = ref('');
const name = ref('');

const read = async () => {
  held.value = true;
  parts.value = await list();
  held.value = false;
};
void read();

const change = async (what: string, asking: Promise<unknown>) => {
  held.value = true;
  said.value = '';
  try { await asking; } catch { said.value = `refused: ${what}`; }
  await read();
};

const addPart = () => {
  const typed = name.value.trim();
  if (typed === '') return;
  name.value = '';
  void change(`add ${typed}`, add(typed));
};
</script>

<template>
  <div data-app>
    <input data-new-name v-model="name" />
    <button data-add :disabled="held" @click="addPart">Add</button>
    <button data-read :disabled="held" @click="read">Read again</button>
    <p data-said>{{ said }}</p>
    <p data-total>{{ parts.reduce((sum, p) => sum + p.count, 0) }} in stock</p>
    <ul>
      <PartRow v-for="p in parts" :key="p.id" :part="p" :held="held" @change="change" />
    </ul>
  </div>
</template>

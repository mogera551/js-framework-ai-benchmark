<!-- The reference implementation of t-due-dates for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { add, ordered, overdue, remove, type Item } from './lib/plan';

const items = ref<Item[]>([]);
const fresh = ref('');
const due = ref('');

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };
const writeDue = (e: Event) => { due.value = (e.target as HTMLInputElement).value; };

const put = () => {
  if (!fresh.value.trim()) return;
  items.value = add(items.value, fresh.value, due.value);
  fresh.value = '';
  due.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <input data-due :value="due" @input="writeDue" />
    <button data-add @click="put">Add</button>
    <ul>
      <li data-row v-for="item in ordered(items)" :key="item.id">
        <span data-text>{{ item.text }}</span>
        <span data-due-shown>{{ item.due }}</span>
        <span data-overdue v-if="overdue(item.due)">past</span>
        <button data-remove @click="items = remove(items, item.id)">Take off</button>
      </li>
    </ul>
  </div>
</template>

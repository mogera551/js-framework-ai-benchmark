<script setup lang="ts">
import { computed, ref } from 'vue';
import { addTodo, remaining, removeTodo, toggleTodo, type Todo } from './lib/todo';
import { byNewestFirst } from './lib/order';
import { shareLink } from './lib/share';

const items = ref<Todo[]>([
  { id: '1', text: 'Buy milk', done: false },
  { id: '2', text: 'a + b', done: false },
]);
const text = ref('');
const newestFirst = ref(false);

const shown = computed(() => (newestFirst.value ? byNewestFirst(items.value) : items.value));
const left = computed(() => remaining(items.value));

const add = () => { items.value = addTodo(items.value, text.value); text.value = ''; };
</script>

<template>
  <div data-app>
    <input data-text :value="text" @input="text = ($event.target as HTMLInputElement).value" />
    <button data-add @click="add">Add</button>
    <button data-order @click="newestFirst = !newestFirst">Newest first</button>
    <span data-remaining>{{ left }}</span>
    <ul>
      <li v-for="t in shown" :key="t.id" data-row :data-row-id="t.id" :data-done="String(t.done)">
        <span data-label>{{ t.text }}</span>
        <button data-toggle :data-toggle-id="t.id" @click="items = toggleTodo(items, t.id)">toggle</button>
        <a data-share :data-share-id="t.id" :href="shareLink(t.text)">share</a>
        <button data-remove :data-remove-id="t.id" @click="items = removeTodo(items, t.id)">remove</button>
      </li>
    </ul>
  </div>
</template>

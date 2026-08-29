<!-- The reference implementation of t-basket for vue.

     Every change to the basket goes through src/lib/basket.ts, which is where
     the task's logic is. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { add, change, remove, total, wanted, type Item } from './lib/basket';

const items = ref<Item[]>([]);
const fresh = ref('');
const onlyWanted = ref(false);

const shown = computed(() => (onlyWanted.value ? wanted(items.value) : items.value));
const sum = computed(() => total(items.value));

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };
const addItem = () => {
  if (!fresh.value.trim()) return;
  items.value = add(items.value, fresh.value);
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="addItem">Add</button>
    <button data-only-wanted @click="onlyWanted = !onlyWanted">Only what is wanted</button>
    <ul>
      <li data-row v-for="item in shown" :key="item.id">
        <span data-name>{{ item.name }}</span>
        <span data-qty>{{ item.qty }}</span>
        <button data-more @click="items = change(items, item.id, 1)">More</button>
        <button data-less @click="items = change(items, item.id, -1)">Fewer</button>
        <button data-remove @click="items = remove(items, item.id)">Take out</button>
      </li>
    </ul>
    <span data-total>{{ sum }}</span>
  </div>
</template>

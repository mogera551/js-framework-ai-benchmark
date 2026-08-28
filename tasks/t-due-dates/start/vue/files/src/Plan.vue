<!-- The plan, for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { add, remove, type Item } from './lib/plan';

const items = ref<Item[]>([]);
const fresh = ref('');

const writeFresh = (e: Event) => { fresh.value = (e.target as HTMLInputElement).value; };

const put = () => {
  if (!fresh.value.trim()) return;
  items.value = add(items.value, fresh.value);
  fresh.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new :value="fresh" @input="writeFresh" />
    <button data-add @click="put">Add</button>
    <ul>
      <li data-row v-for="item in items" :key="item.id">
        <span data-text>{{ item.text }}</span>
        <button data-remove @click="items = remove(items, item.id)">Take off</button>
      </li>
    </ul>
  </div>
</template>

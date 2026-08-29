<!-- The reference implementation of t-stock-list for vue: the current API,
     <script setup> with the Composition API. -->
<script setup lang="ts">
import { ref } from 'vue';
import { add, remove, rename, shown, toggle, type Filter, type Item } from './lib/stock';

const items = ref<Item[]>([]);
const name = ref('');
const count = ref('');
const filter = ref<Filter>('all');

const writeName = (e: Event) => { name.value = (e.target as HTMLInputElement).value; };
const writeCount = (e: Event) => { count.value = (e.target as HTMLInputElement).value; };
const put = () => { items.value = add(items.value, name.value, Number(count.value)); };
</script>

<template>
  <div data-app>
    <input data-new-name :value="name" @input="writeName" />
    <input data-new-count :value="count" @input="writeCount" />
    <button data-add @click="put">Add</button>
    <button data-filter-all @click="filter = 'all'">All</button>
    <button data-filter-in @click="filter = 'in'">In stock</button>
    <button data-filter-out @click="filter = 'out'">Out of stock</button>
    <ul>
      <li data-row v-for="item in shown(items, filter)" :key="item.id">
        <span data-name>{{ item.name }}</span>
        <span data-count>{{ item.count }}</span>
        <span data-in-stock v-if="item.inStock">in stock</span>
        <button data-rename @click="items = rename(items, item.id, name)">Rename</button>
        <button data-toggle @click="items = toggle(items, item.id)">Toggle</button>
        <button data-remove @click="items = remove(items, item.id)">Take off</button>
      </li>
    </ul>
  </div>
</template>

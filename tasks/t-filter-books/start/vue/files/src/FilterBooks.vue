<!-- The starting tree of t-filter-books for vue - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to
     be added to it. This is that codebase: the list and a Refresh button, with
     no category, no order and nothing to get out of order. It builds, and it
     fails the core acceptance set. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchBooks, type Category, type Order } from './lib/api';

const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
const ORDERS: Order[] = ['title', 'year'];

const showing = ref('');
const status = ref('fetching');
const titles = ref<string[]>([]);
let asked = 0;

const load = () => {
  asked += 1;
  const mine = asked;
  status.value = 'fetching';
  void fetchBooks('all', 'title').then((found) => {
    if (mine !== asked) return;
    titles.value = found;
    showing.value = 'all by title';
    status.value = 'ready';
  });
};

onMounted(() => { load(); });
</script>

<template>
  <div data-app>
    <button data-refresh @click="load">Refresh</button>
    <span data-showing>{{ showing }}</span>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-title v-for="title in titles" :key="title">{{ title }}</li>
    </ul>
  </div>
</template>

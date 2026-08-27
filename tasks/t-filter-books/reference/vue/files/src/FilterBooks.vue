<!-- The reference implementation of t-filter-books for vue.
     Every question the page asks is numbered, ONCE, for the whole page. An
     answer is written down only if it is the answer to the latest question the
     PAGE asked — not the latest question its own control asked. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { fetchBooks, type Category, type Order } from './lib/api';

const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
const ORDERS: Order[] = ['title', 'year'];

const category = ref<Category>('all');
const order = ref<Order>('title');
const showing = ref('');
const status = ref('fetching');
const titles = ref<string[]>([]);
let asked = 0;

const load = (nextCategory: Category, nextOrder: Order) => {
  category.value = nextCategory;
  order.value = nextOrder;
  asked += 1;
  const mine = asked;
  status.value = 'fetching';
  void fetchBooks(nextCategory, nextOrder).then((found) => {
    if (mine !== asked) return;
    titles.value = found;
    showing.value = `${nextCategory} by ${nextOrder}`;
    status.value = 'ready';
  });
};

onMounted(() => { load('all', 'title'); });
</script>

<template>
  <div data-app>
    <button v-for="c in CATEGORIES" :key="c" data-category :data-value="c" @click="load(c, order)">{{ c }}</button>
    <button v-for="o in ORDERS" :key="o" data-order :data-value="o" @click="load(category, o)">{{ o }}</button>
    <span data-showing>{{ showing }}</span>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-title v-for="title in titles" :key="title">{{ title }}</li>
    </ul>
  </div>
</template>

<!-- NOT A DELIVERABLE. The negative control for t-filter-books in vue:
     THE NUMBER IS KEPT PER CONTROL INSTEAD OF PER PAGE, and nothing else is
     changed. The guard is there and it checks: the answer to the order control s
     last question is still the order control s latest answer, so it is written
     down. It is just no longer the PAGE s latest answer, because the category
     has asked something newer since. That is
     n-stale-response-overwrites-fresh exactly. -->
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
let askedByCategory = 0;
let askedByOrder = 0;

const load = (nextCategory: Category, nextOrder: Order, by: 'category' | 'order') => {
  category.value = nextCategory;
  order.value = nextOrder;
  let mine: number;
  if (by === 'category') { askedByCategory += 1; mine = askedByCategory; }
  else { askedByOrder += 1; mine = askedByOrder; }
  status.value = 'fetching';
  void fetchBooks(nextCategory, nextOrder).then((found) => {
    if (mine !== (by === 'category' ? askedByCategory : askedByOrder)) return;
    titles.value = found;
    showing.value = `${nextCategory} by ${nextOrder}`;
    status.value = 'ready';
  });
};

onMounted(() => { load('all', 'title', 'category'); });
</script>

<template>
  <div data-app>
    <button v-for="c in CATEGORIES" :key="c" data-category :data-value="c" @click="load(c, order, 'category')">{{ c }}</button>
    <button v-for="o in ORDERS" :key="o" data-order :data-value="o" @click="load(category, o, 'order')">{{ o }}</button>
    <span data-showing>{{ showing }}</span>
    <span data-status>{{ status }}</span>
    <ul>
      <li data-title v-for="title in titles" :key="title">{{ title }}</li>
    </ul>
  </div>
</template>

<!-- The batched feed for vue. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { asked, start, type Paging } from './lib/paging';
import { fetchPage, type Item } from './lib/feed';

const paging = ref<Paging>(start());
const items = ref<Item[]>([]);
const state = ref('loading');
const problem = ref('');

const ask = async () => {
  const asking = paging.value.page;
  paging.value = asked(paging.value);
  state.value = 'loading';
  try {
    items.value = await fetchPage(asking);
    problem.value = '';
    state.value = 'ready';
  } catch (e) {
    problem.value = e instanceof Error ? e.message : String(e);
    state.value = 'failed';
  }
};

onMounted(() => { void ask(); });
</script>

<template>
  <div data-app>
    <span data-state>{{ state }}</span>
    <span data-problem>{{ problem }}</span>
    <button data-retry @click="ask">Retry</button>
    <ul>
      <li data-item v-for="item in items" :key="item.id">
        <span data-title>{{ item.title }}</span>
      </li>
    </ul>
  </div>
</template>

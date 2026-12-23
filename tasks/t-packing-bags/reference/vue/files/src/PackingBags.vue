<!-- The reference implementation of t-packing-bags for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import BagCard from './BagCard.vue';
import { standing, ticked, withBag, withThing, type Bag } from './lib/bags';

const bags = ref<Bag[]>([]);
const name = ref('');

const addBag = () => {
  const next = withBag(bags.value, name.value);
  if (next === null) return;
  bags.value = next;
  name.value = '';
};
</script>

<template>
  <div data-app>
    <input data-new-bag v-model="name" />
    <button data-add-bag @click="addBag">Add bag</button>
    <p data-standing>{{ standing(bags) }}</p>
    <BagCard
      v-for="b in bags" :key="b.name" :bag="b"
      @add="(thing) => (bags = withThing(bags, b.name, thing))"
      @tick="(id) => (bags = ticked(bags, b.name, id))"
      @take-off="bags = bags.filter((x) => x.name !== b.name)"
    />
  </div>
</template>

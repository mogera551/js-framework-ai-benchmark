<script setup lang="ts">
import { ref } from 'vue';
import { packed, type Bag } from './lib/bags';

defineProps<{ bag: Bag }>();
const emit = defineEmits<{ add: [thing: string]; tick: [id: number]; takeOff: [] }>();
const typed = ref('');

const addThing = () => {
  if (typed.value.trim() === '') return;
  emit('add', typed.value.trim());
  typed.value = '';
};
</script>

<template>
  <section data-bag>
    <h2 data-bag-name>{{ bag.name }}</h2>
    <p data-packed>{{ packed(bag.things) }}</p>
    <input data-new-thing v-model="typed" />
    <button data-add-thing @click="addThing">Add</button>
    <button data-take-off @click="emit('takeOff')">Take off</button>
    <ul>
      <li v-for="t in bag.things" :key="t.id" data-thing>
        <input type="checkbox" data-tick :checked="t.packed" @change="emit('tick', t.id)" /> <span data-thing-name>{{ t.name }}</span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { put, remove, rename, type Part } from './lib/api';

const props = defineProps<{ part: Part; held: boolean }>();
const emit = defineEmits<{ change: [what: string, asking: Promise<unknown>] }>();
const name = ref('');

const renamePart = () => {
  const typed = name.value.trim();
  if (typed === '') return;
  name.value = '';
  emit('change', `rename ${props.part.name} to ${typed}`, rename(props.part.id, typed));
};
</script>

<template>
  <li data-part>
    <span data-name>{{ part.name }}</span>
    <span data-count>{{ part.count }}</span>
    <button data-more :disabled="held" @click="emit('change', `one more of ${part.name}`, put(part.id, 1))">One more</button>
    <button data-less :disabled="held || part.count === 0" @click="emit('change', `one less of ${part.name}`, put(part.id, -1))">One less</button>
    <input data-name-field v-model="name" />
    <button data-rename :disabled="held" @click="renamePart">Rename</button>
    <button data-remove :disabled="held" @click="emit('change', `remove ${part.name}`, remove(part.id))">Remove</button>
  </li>
</template>

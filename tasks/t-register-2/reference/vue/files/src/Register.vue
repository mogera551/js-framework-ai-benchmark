<!-- The register of pupils, for vue: the page holds the list, and every change to it
     goes through src/lib/register.ts. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { add, removePupil, togglePresent, type Pupil } from './lib/register';

const pupils = ref<Pupil[]>([]);
const fresh = ref('');

const change = (next: Pupil[]) => { pupils.value = next; };

const addPupil = () => {
  const next = add(pupils.value, fresh.value);
  if (next === null) return;
  change(next);
  fresh.value = '';
};

const shown = computed(() => pupils.value);
</script>

<template>
  <div data-app>
    <input data-name v-model="fresh" />
    <button data-add @click="addPupil">Add</button>
    <p>Pupils <span data-count>{{ shown.length }}</span></p>
    <p>Present <span data-present-count>{{ shown.filter((p) => p.present).length }}</span></p>
    <ul>
      <li v-for="p in shown" :key="p.id" data-pupil>
        <span data-pupil-name>{{ p.name }}</span>
        <span data-mark>{{ p.present ? 'present' : 'absent' }}</span>
        <button data-present @click="change(togglePresent(pupils, p.id))">Present</button>
        <button data-remove @click="change(removePupil(pupils, p.id))">Remove</button>
      </li>
    </ul>
  </div>
</template>

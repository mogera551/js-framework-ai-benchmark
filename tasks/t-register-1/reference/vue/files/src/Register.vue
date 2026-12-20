<!-- The register of pupils, for vue: the page holds the list, and every change to it
     goes through src/lib/register.ts. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { add, removePupil, type Pupil } from './lib/register';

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
    <ul>
      <li v-for="p in shown" :key="p.id" data-pupil>
        <span data-pupil-name>{{ p.name }}</span>
        <button data-remove @click="change(removePupil(pupils, p.id))">Remove</button>
      </li>
    </ul>
  </div>
</template>

<!-- The register of pupils, for vue: the page holds the list, and every change to it
     goes through src/lib/register.ts. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './lib/register';
import { read, write } from './lib/store';

const pupils = ref<Pupil[]>([]);
const fresh = ref('');
const filter = ref<Filter>('All');
const status = ref('');
const history = ref<Pupil[][]>([]);

const change = (next: Pupil[]) => { history.value = [...history.value, pupils.value]; pupils.value = next; };

const addPupil = () => {
  const next = add(pupils.value, fresh.value);
  if (next === null) return;
  change(next);
  fresh.value = '';
};

const save = () => { write(serialise(pupils.value)); status.value = 'saved'; };
const load = () => {
  const held = parse(read());
  if (held === null) { status.value = 'the register could not be read'; return; }
  change(held);
  status.value = 'loaded';
};

const undo = () => {
  const was = history.value;
  const last = was.at(-1);
  if (last === undefined) { status.value = 'nothing to take back'; return; }
  pupils.value = last;
  history.value = was.slice(0, -1);
};

const shown = computed(() => shownBy(pupils.value, filter.value));
</script>

<template>
  <div data-app>
    <input data-name v-model="fresh" />
    <button data-add @click="addPupil">Add</button>
    <button data-show-all @click="filter = 'All'">All</button>
    <button data-show-red @click="filter = 'Red'">Red</button>
    <button data-show-blue @click="filter = 'Blue'">Blue</button>
    <button data-save @click="save">Save</button>
    <button data-load @click="load">Load</button>
    <button data-undo @click="undo">Take back</button>
    <p data-status>{{ status }}</p>
    <p>Pupils <span data-count>{{ shown.length }}</span></p>
    <p>Present <span data-present-count>{{ shown.filter((p) => p.present).length }}</span></p>
    <ul>
      <li v-for="p in shown" :key="p.id" data-pupil>
        <span data-pupil-name>{{ p.name }}</span>
        <span data-mark>{{ p.present ? 'present' : 'absent' }}</span>
        <button data-present @click="change(togglePresent(pupils, p.id))">Present</button>
        <span data-group>{{ p.group }}</span>
        <button data-switch @click="change(switchGroup(pupils, p.id))">Switch</button>
        <button data-remove @click="change(removePupil(pupils, p.id))">Remove</button>
      </li>
    </ul>
  </div>
</template>

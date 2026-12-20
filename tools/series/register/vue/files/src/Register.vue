<!-- The register of pupils, for vue: the page holds the list, and every change to it
     goes through src/lib/register.ts. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { add, removePupil, type Pupil } from './lib/register'; // @1-1
import { add, removePupil, togglePresent, type Pupil } from './lib/register'; // @2-2
import { add, removePupil, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './lib/register'; // @3-3
import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './lib/register'; // @4+
import { read, write } from './lib/store'; // @4+

const pupils = ref<Pupil[]>([]);
const fresh = ref('');
const filter = ref<Filter>('All'); // @3+
const status = ref(''); // @4+
const history = ref<Pupil[][]>([]); // @5+

const change = (next: Pupil[]) => { pupils.value = next; }; // @1-4
const change = (next: Pupil[]) => { history.value = [...history.value, pupils.value]; pupils.value = next; }; // @5+

const addPupil = () => {
  const next = add(pupils.value, fresh.value);
  if (next === null) return;
  change(next);
  fresh.value = '';
};
// @4{

const save = () => { write(serialise(pupils.value)); status.value = 'saved'; };
const load = () => {
  const held = parse(read());
  if (held === null) { status.value = 'the register could not be read'; return; }
  change(held);
  status.value = 'loaded';
};
// }@
// @5{

const undo = () => {
  const was = history.value;
  const last = was.at(-1);
  if (last === undefined) { status.value = 'nothing to take back'; return; }
  pupils.value = last;
  history.value = was.slice(0, -1);
};
// }@

const shown = computed(() => pupils.value); // @1-2
const shown = computed(() => shownBy(pupils.value, filter.value)); // @3+
</script>

<template>
  <div data-app>
    <input data-name v-model="fresh" />
    <button data-add @click="addPupil">Add</button>
    <!-- @3{ -->
    <button data-show-all @click="filter = 'All'">All</button>
    <button data-show-red @click="filter = 'Red'">Red</button>
    <button data-show-blue @click="filter = 'Blue'">Blue</button>
    <!-- }@ -->
    <!-- @4{ -->
    <button data-save @click="save">Save</button>
    <button data-load @click="load">Load</button>
    <!-- }@ -->
    <button data-undo @click="undo">Take back</button><!-- @5+ -->
    <p data-status>{{ status }}</p><!-- @4+ -->
    <p>Pupils <span data-count>{{ shown.length }}</span></p>
    <p>Present <span data-present-count>{{ shown.filter((p) => p.present).length }}</span></p><!-- @2+ -->
    <ul>
      <li v-for="p in shown" :key="p.id" data-pupil>
        <span data-pupil-name>{{ p.name }}</span>
        <span data-mark>{{ p.present ? 'present' : 'absent' }}</span><!-- @2+ -->
        <button data-present @click="change(togglePresent(pupils, p.id))">Present</button><!-- @2+ -->
        <span data-group>{{ p.group }}</span><!-- @3+ -->
        <button data-switch @click="change(switchGroup(pupils, p.id))">Switch</button><!-- @3+ -->
        <button data-remove @click="change(removePupil(pupils, p.id))">Remove</button>
      </li>
    </ul>
  </div>
</template>

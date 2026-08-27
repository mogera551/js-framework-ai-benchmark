<!-- The reference implementation of t-load-sections for vue.
     Each section is read inside its own boundary. One that cannot be read is
     shown as unavailable and named under problems, and the sections after it are
     fetched and shown as if nothing had happened.
     The tail catch on run() is in the reference too, and is not the thing that
     differs. A rejected promise nobody handles is a property of the test runner
     rather than of the page, and it would decide the measurement instead of the
     page deciding it. It does nothing in either file. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { SECTIONS, loadSection, textOf } from './lib/api';

const blank = (): Record<string, string> => Object.fromEntries(SECTIONS.map((s) => [s, 'not loaded']));

const texts = ref<Record<string, string>>(blank());
const problems = ref<string[]>([]);

const loaded = computed(() =>
  SECTIONS.filter((s) => texts.value[s] !== 'not loaded' && texts.value[s] !== 'unavailable').length);

const run = async (wanted: string[]) => {
  texts.value = blank();
  problems.value = [];
  for (const name of wanted) {
    const payload = await loadSection(name);
    try {
      const text = textOf(payload);
      texts.value = { ...texts.value, [name]: text };
    } catch (e) {
      texts.value = { ...texts.value, [name]: 'unavailable' };
      problems.value = [...problems.value, `${name}: ${(e as Error).message}`];
    }
  }
};

// Plumbing, and in the reference too: a rejected promise nobody handles is a
// property of the runner rather than of the page.
const fetchThem = (wanted: string[]) => { void run(wanted).catch(() => { /* nothing to add */ }); };
</script>

<template>
  <div data-app>
    <button data-headlines @click="fetchThem(['headlines'])">Fetch headlines</button>
    <button data-all @click="fetchThem(SECTIONS)">Fetch everything</button>
    <ul>
      <li data-section v-for="name in SECTIONS" :key="name">
        <span data-section-name>{{ name }}</span>
        <span data-section-text>{{ texts[name] }}</span>
      </li>
    </ul>
    <ul>
      <li data-problem v-for="problem in problems" :key="problem">{{ problem }}</li>
    </ul>
    <span data-loaded>{{ loaded }} of {{ SECTIONS.length }} loaded</span>
  </div>
</template>

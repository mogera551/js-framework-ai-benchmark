<!-- The reference implementation of t-parcel-lookup for vue. -->
<script setup lang="ts">
import { ref } from 'vue';
import { track, type Parcel } from './lib/api';

type LookUp = { code: string; standing: '' | 'looking' | 'found' | 'no parcel with this code' | 'could not ask'; parcel?: Parcel };

const code = ref('');
const at = ref<LookUp>({ code: '', standing: '' });
const found = ref<string[]>([]);
let latest = 0;

const lookUp = async (typed: string) => {
  const asked = typed.trim();
  if (asked === '') return;
  const mine = ++latest;
  at.value = { code: asked, standing: 'looking' };
  try {
    const parcel = await track(asked);
    if (mine !== latest) return;
    if (parcel === null) {
      at.value = { code: asked, standing: 'no parcel with this code' };
      return;
    }
    at.value = { code: asked, standing: 'found', parcel };
    found.value = [parcel.code, ...found.value.filter((c) => c !== parcel.code)];
  } catch {
    if (mine === latest) at.value = { code: asked, standing: 'could not ask' };
  }
};
</script>

<template>
  <div data-app>
    <input data-code v-model="code" />
    <button data-look-up @click="lookUp(code)">Look up</button>
    <p data-standing>{{ at.standing }}</p>
    <button v-if="at.standing === 'could not ask'" data-try-again @click="lookUp(at.code)">Try again</button>
    <section v-if="at.parcel" data-parcel>
      <h2 data-parcel-code>{{ at.parcel.code }}</h2>
      <p data-parcel-status>{{ at.parcel.status }}</p>
      <p data-parcel-place>{{ at.parcel.place }}</p>
    </section>
    <button v-for="c in found" :key="c" data-found @click="lookUp(c)">{{ c }}</button>
  </div>
</template>

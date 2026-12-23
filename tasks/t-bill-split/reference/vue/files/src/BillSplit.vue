<!-- The reference implementation of t-bill-split for vue. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { split, TIPS } from './lib/split';

const bill = ref('');
const people = ref('1');
const percent = ref(10);
const figures = computed(() => split(bill.value, people.value, percent.value));
</script>

<template>
  <div data-app>
    <label>Bill <input data-bill v-model="bill" /></label>
    <label>People <input data-people v-model="people" /></label>
    <label v-for="t in TIPS" :key="t"><input type="radio" name="tip" data-tip :value="t" v-model="percent" /> {{ t }}%</label>
    <p>Tip <span data-tip-amount>{{ figures.tip }}</span></p>
    <p>Total <span data-total>{{ figures.total }}</span></p>
    <p>Each pays <span data-each>{{ figures.each }}</span></p>
    <p>Left over <span data-over>{{ figures.over }}</span></p>
  </div>
</template>

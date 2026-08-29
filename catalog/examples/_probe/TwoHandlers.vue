<!-- A single-file component with a handler on the control and one on the
     container the same click reaches on its way up. It exists so the canary
     beside it can record what this environment does with that shape. -->
<script setup lang="ts">
import { ref } from 'vue';

const count = ref(0);
const bump = () => { count.value += 1; };
</script>

<template>
  <div @click="bump">
    <button data-btn @click="bump">{{ count }}</button>
  </div>
</template>

<!-- The part that actually reads the environment for variant 05. -->
<script setup lang="ts">
import { inject } from 'vue';
const stamp = inject<string>('stamp')!;
</script>

<template>
  <span data-stamp="05" data-allow-mismatch="class" :class="stamp.replace(/ /g, '-')">fixed</span>
</template>

<!-- RowOdd: the other; identical output, different component. -->
<script setup lang="ts">
defineProps<{ id?: string }>();
</script>

<template>
  <li><input data-field :data-for="id" data-variant="05" /></li>
</template>

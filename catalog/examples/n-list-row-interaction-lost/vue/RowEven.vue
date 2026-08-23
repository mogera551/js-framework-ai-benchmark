<!-- RowEven: one of the two interchangeable row types. -->
<script setup lang="ts">
defineProps<{ id?: string }>();
</script>

<template>
  <li><input data-field :data-for="id" data-variant="05" /></li>
</template>

<!-- Candidate 10: v-bind spread beside an attribute of the same name. -->
<script setup lang="ts">
const extra = { title: 'from the spread' };
</script>

<template><span data-out v-bind="extra" title="written directly" /></template>

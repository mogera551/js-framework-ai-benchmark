<!-- Candidate 14: a style bound to a value with a custom property. -->
<script setup lang="ts">
const style = { '--x': 1 };
</script>

<template><span data-out :style="style" /></template>

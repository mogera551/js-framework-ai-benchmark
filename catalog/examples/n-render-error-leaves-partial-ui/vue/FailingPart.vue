<!-- Fails while producing itself. -->
<script setup lang="ts">
throw new Error('while producing this part');
</script>

<template><span data-boom /></template>

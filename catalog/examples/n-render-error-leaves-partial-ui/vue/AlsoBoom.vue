<!-- A second failing part, outside whatever contains the first. -->
<script setup lang="ts">
throw new Error('while producing the other part');
</script>

<template><span data-boom /></template>

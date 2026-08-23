<!-- Candidate 11: an attribute bound to undefined. -->
<script setup lang="ts">
const nothing = undefined;
</script>

<template><span data-out :title="nothing" /></template>

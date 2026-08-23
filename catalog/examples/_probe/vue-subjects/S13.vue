<!-- Candidate 13: a boolean attribute bound to the empty string. -->
<script setup lang="ts">
const value = '' as unknown as boolean;
</script>

<template><input data-out :disabled="value" /></template>

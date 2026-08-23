<script setup lang="ts">
const props = defineProps<{ readEnv: () => string }>();
// Present only when the environment says so, which it does ahead of time and
// does not live.
const extra = props.readEnv().includes('ahead') ? { title: props.readEnv() } : {};
</script>
<template><span data-stamp data-allow-mismatch="attribute" v-bind="extra">fixed</span></template>

<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();
  const extra = readEnv().includes('ahead') ? { title: readEnv() } : {};
</script>
<span data-stamp {...extra}>fixed</span>

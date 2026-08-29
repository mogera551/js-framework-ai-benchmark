<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();
</script>
<span data-stamp title={readEnv()}>fixed</span>

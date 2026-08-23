<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();
</script>
<span data-stamp style="--stamp: {readEnv().replace(/ /g, '-')}">fixed</span>

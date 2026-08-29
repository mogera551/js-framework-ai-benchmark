<script lang="ts">
  let { readEnv }: { readEnv: () => string } = $props();
</script>
<span data-stamp class={readEnv().replace(/ /g, '-')}>fixed</span>

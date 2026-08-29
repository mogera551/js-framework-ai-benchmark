<!-- In what order do the lifecycle callbacks run around the first render? -->
<script>
  import { beforeUpdate, afterUpdate, onMount } from 'svelte';
  const log = [];
  let out = '';
  beforeUpdate(() => { log.push('before'); });
  afterUpdate(() => { log.push('after'); });
  onMount(() => { log.push('mount'); setTimeout(() => { out = log.join('>'); }, 0); });
</script>
<span data-out>{out}</span>

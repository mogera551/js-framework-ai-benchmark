<!-- VIOLATION 08 of n-derived-value-from-stale-input (svelte) — the computation is wrapped in untrack.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(untrack(() => price * quantity));
</script>

<span data-total="08">{total}</span>

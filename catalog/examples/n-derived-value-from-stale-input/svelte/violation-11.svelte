<!-- VIOLATION 11 of n-derived-value-from-stale-input (svelte) — the result is handed to a part that captures it once.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  import HeldTotal from './HeldTotal.svelte';

  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);
</script>

<HeldTotal id="11" total={total} />

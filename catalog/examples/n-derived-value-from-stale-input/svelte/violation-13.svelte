<!-- VIOLATION 13 of n-derived-value-from-stale-input (svelte) — the inputs are read through a derived that untracks them.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  import { untrack } from 'svelte';

  let { price, quantity }: { price: number; quantity: number } = $props();

  const inputs = $derived.by(() => untrack(() => ({ price, quantity })));
  const total = $derived(inputs.price * inputs.quantity);
</script>

<span data-total="13">{total}</span>

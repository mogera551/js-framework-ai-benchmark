<!-- VIOLATION 07 of n-derived-value-from-stale-input (svelte) — the computation is captured in a closure made at setup.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const compute = ((p: number, q: number) => () => p * q)(price, quantity);
  const total = $derived(compute());
</script>

<span data-total="07">{total}</span>

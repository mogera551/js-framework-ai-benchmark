<!-- VIOLATION 05 of n-derived-value-from-stale-input (svelte) — the computation reads a snapshot of the inputs.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const inputs = $state({ price, quantity });
  const snapshot = $state.snapshot(inputs);
  const total = $derived(snapshot.price * snapshot.quantity);
</script>

<span data-total="05">{total}</span>

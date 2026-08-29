<!-- VIOLATION 14 of n-derived-value-from-stale-input (svelte) — the result is written once into raw state.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const held = $state.raw({ total: price * quantity });
  const total = $derived(held.total);
</script>

<span data-total="14">{total}</span>

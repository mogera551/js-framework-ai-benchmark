<!-- VIOLATION 03 of n-derived-value-from-stale-input (svelte) — the result is computed once into state.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $state(price * quantity);
</script>

<span data-total="03">{total}</span>

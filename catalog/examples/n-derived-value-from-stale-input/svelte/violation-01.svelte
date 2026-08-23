<!-- VIOLATION 01 of n-derived-value-from-stale-input (svelte) — the result is a plain constant computed at setup.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = price * quantity;
</script>

<span data-total="01">{total}</span>

<!-- VIOLATION 02 of n-derived-value-from-stale-input (svelte) — the computation reads a copy of the input taken at setup.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const quantityAtSetup = quantity;
  const total = $derived(price * quantityAtSetup);
</script>

<span data-total="02">{total}</span>

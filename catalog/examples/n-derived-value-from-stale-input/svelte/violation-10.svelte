<!-- VIOLATION 10 of n-derived-value-from-stale-input (svelte) — the computation reads a plain mirror kept up to date for one input.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const mirror = { price, quantity };
  $effect(() => { mirror.price = price; });
  const total = $derived(mirror.price * mirror.quantity);
</script>

<span data-total="10">{total}</span>

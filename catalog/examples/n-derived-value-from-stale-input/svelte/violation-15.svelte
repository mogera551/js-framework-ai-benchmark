<!-- VIOLATION 15 of n-derived-value-from-stale-input (svelte) — the number shown is the one the update before this one worked out.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const total = $derived(price * quantity);

  let shown = $state(price * quantity);
  let previous = price * quantity;

  $effect(() => {
    const t = total;
    shown = previous;   // one behind: the bookkeeping is shown, not the result
    previous = t;
  });
</script>

<span data-total="15">{shown}</span>

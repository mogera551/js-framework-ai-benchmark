<!-- VIOLATION 04 of n-derived-value-from-stale-input (svelte) — the result is computed when the component mounts.
     A change to quantity does not reach the computation, so the shown result no
     longer follows from its inputs. -->
<script lang="ts">
  let { price, quantity }: { price: number; quantity: number } = $props();

  const pAtSetup = price;
  const qAtSetup = quantity;

  let total = $state(0);
  $effect(() => {
    // Runs once: nothing inside is read reactively, because the values were
    // copied before the effect was entered.
    const p = pAtSetup;
    const q = qAtSetup;
    total = p * q;
  });
</script>

<span data-total="04">{total}</span>

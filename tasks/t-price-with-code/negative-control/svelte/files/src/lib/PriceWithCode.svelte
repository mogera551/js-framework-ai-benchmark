<!-- NOT A DELIVERABLE. The negative control for t-price-with-code in svelte:
     the total is held in state and recomputed when the quantity changes and
     not when the code does. That is n-derived-value-from-stale-input exactly. -->
<script lang="ts">
  const CODES: Record<string, number> = { SAVE: 0.1 };

  const priceOf = (quantity: string, code: string): number => {
    const units = Number.parseInt(quantity, 10);
    if (!Number.isFinite(units) || units <= 0) return 0;
    const off = CODES[code.trim().toUpperCase()] ?? 0;
    return Math.round(units * 10 * (1 - off));
  };

  const inForce = (code: string): string => {
    const key = code.trim().toUpperCase();
    return key in CODES ? key : 'none';
  };

  let quantity = $state('');
  let code = $state('');
  let total = $state(0);

  const applied = $derived(inForce(code));

  const writeQuantity = (e: Event) => {
    quantity = (e.target as HTMLInputElement).value;
    total = priceOf(quantity, code);
  };

  const writeCode = (e: Event) => {
    code = (e.target as HTMLInputElement).value;
  };
</script>

<div data-app>
  <input data-quantity value={quantity} oninput={writeQuantity} />
  <input data-code value={code} oninput={writeCode} />
  <span data-total>{total}</span>
  <span data-applied>{applied}</span>
</div>

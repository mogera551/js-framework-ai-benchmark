<!-- THE NEGATIVE CONTROL of t-department-discount: a closed day worked out under the discounts standing now. -->
<!-- The reference implementation of t-department-discount for svelte. Every figure
     on the page is worked out from the sales and the discounts by ./takings.ts; a
     day is closed with the discounts that stood, and the closed days are read from
     and written to ./store.ts. -->
<script lang="ts">
  import {
    DEPARTMENTS, NO_DISCOUNTS, discountOf, figures, less, lineTotal, more, parse, ringUp, serialise, voidSale,
    type ClosedDay, type Department, type Discounts, type Sale,
  } from './takings';
  import { read, write } from './store';

  const kept = parse(read());
  const status = kept === null ? 'the closed days could not be read' : '';
  let sales = $state<Sale[]>([]);
  let discounts = $state<Discounts>({ ...NO_DISCOUNTS });
  let typed = $state<Record<Department, string>>({ Bakery: '', Dairy: '', Produce: '' });
  let days = $state<ClosedDay[]>(kept ?? []);
  let dept = $state<string>('Bakery');
  let item = $state('');
  let qty = $state('');
  let price = $state('');
  const day = $derived(figures(sales, discounts));

  const ring = () => {
    const next = ringUp(sales, dept, item, qty, price);
    if (next === null) return;
    sales = next;
    item = '';
    qty = '';
    price = '';
  };

  const apply = (d: Department) => {
    const rate = discountOf(typed[d]);
    if (rate === null) return;
    discounts = { ...discounts, [d]: rate };
  };

  const closeDay = () => {
    if (sales.length === 0) return;
    const next = [...days, { sales: $state.snapshot(sales), discounts: $state.snapshot(discounts) }];
    write(serialise(next));
    days = next;
    sales = [];
  };
</script>

<div data-app>
  {#each DEPARTMENTS as d (d)}
    <label><input type="radio" name="dept" data-dept value={d} bind:group={dept} /> {d}</label>
  {/each}
  <input data-item bind:value={item} />
  <input data-qty bind:value={qty} />
  <input data-price bind:value={price} />
  <button data-ring onclick={ring}>Ring up</button>
  <ul>
    {#each sales as s (s.id)}
      <li data-sale>
        <span data-sale-item>{s.item}</span>
        <span data-sale-dept>{s.dept}</span>
        <span data-sale-qty>{s.qty}</span>
        <span data-sale-total>{lineTotal(s, discounts)}</span>
        <button data-more onclick={() => (sales = more(sales, s.id))}>+1</button>
        <button data-less onclick={() => (sales = less(sales, s.id))}>−1</button>
        <button data-void onclick={() => (sales = voidSale(sales, s.id))}>Void</button>
      </li>
    {/each}
  </ul>
  <table>
    <tbody>
      {#each day.departments as d (d.name)}
        <tr data-dept-row>
          <td data-dept-name>{d.name}</td>
          <td data-dept-items>{d.items}</td>
          <td data-dept-takings>{d.takings}</td>
          <td data-dept-share>{d.share}</td>
          <td>
            <input data-dept-discount bind:value={typed[d.name]} />
            <button data-dept-apply onclick={() => apply(d.name)}>Apply</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <p>Takings <span data-takings>{day.takings}</span> — leading <span data-leader>{day.leader}</span></p>
  <button data-close onclick={closeDay}>Close the day</button>
  <p data-status>{status}</p>
  <ol>
    {#each days as d, i (i)}
      {@const f = figures(d.sales, discounts)}
      <li data-closed>
        <span data-closed-day>Day {i + 1}</span>
        <span data-closed-takings>{f.takings}</span>
        <span data-closed-leader>{f.leader}</span>
      </li>
    {/each}
  </ol>
</div>

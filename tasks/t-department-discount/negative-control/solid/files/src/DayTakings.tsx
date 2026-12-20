// THE NEGATIVE CONTROL of t-department-discount: the discount added the plain way, a closed
// day worked out under the discounts standing now. It passes the shipped tests and fails
// the points the core set alone holds.
// The reference implementation of t-department-discount for solid.
//
// The component holds the sales, the discounts, the closed days and the form;
// every figure on the page is worked out from those by src/lib/takings.ts. A day is
// closed with the discounts that stood, so a closed day's figures never follow the
// discounts set afterwards, and the closed days are read from and written to
// src/lib/store.ts.
import { createMemo, createSignal, For, Index } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  DEPARTMENTS, NO_DISCOUNTS, discountOf, figures, less, lineTotal, more, parse, ringUp, serialise, voidSale,
  type ClosedDay, type Department, type Discounts, type Sale,
} from './lib/takings';
import { read, write } from './lib/store';

export function DayTakings(): JSX.Element {
  const kept = parse(read());
  const status = kept === null ? 'the closed days could not be read' : '';
  const [sales, setSales] = createSignal<Sale[]>([]);
  const [discounts, setDiscounts] = createSignal<Discounts>({ ...NO_DISCOUNTS });
  const typed: Record<Department, string> = { Bakery: '', Dairy: '', Produce: '' };
  const [days, setDays] = createSignal<ClosedDay[]>(kept ?? []);
  const [dept, setDept] = createSignal<string>('Bakery');
  const [item, setItem] = createSignal('');
  const [qty, setQty] = createSignal('');
  const [price, setPrice] = createSignal('');
  const day = createMemo(() => figures(sales(), discounts()));

  const ring = () => {
    const next = ringUp(sales(), dept(), item(), qty(), price());
    if (next === null) return;
    setSales(next);
    setItem('');
    setQty('');
    setPrice('');
  };

  const apply = (d: Department) => {
    const rate = discountOf(typed[d]);
    if (rate === null) return;
    setDiscounts((was) => ({ ...was, [d]: rate }));
  };

  const closeDay = () => {
    if (sales().length === 0) return;
    const next = [...days(), { sales: sales(), discounts: discounts() }];
    write(serialise(next));
    setDays(next);
    setSales([]);
  };

  return (
    <div data-app>
      <For each={[...DEPARTMENTS]}>{(d) => (
        <label><input type="radio" name="dept" data-dept value={d} checked={dept() === d} onChange={() => setDept(d)} /> {d}</label>
      )}</For>
      <input data-item value={item()} onInput={(e) => setItem(e.currentTarget.value)} />
      <input data-qty value={qty()} onInput={(e) => setQty(e.currentTarget.value)} />
      <input data-price value={price()} onInput={(e) => setPrice(e.currentTarget.value)} />
      <button data-ring onClick={ring}>Ring up</button>
      <ul>
        <For each={sales()}>{(s) => (
          <li data-sale>
            <span data-sale-item>{s.item}</span>
            <span data-sale-dept>{s.dept}</span>
            <span data-sale-qty>{s.qty}</span>
            <span data-sale-total>{lineTotal(s, discounts())}</span>
            <button data-more onClick={() => setSales((was) => more(was, s.id))}>+1</button>
            <button data-less onClick={() => setSales((was) => less(was, s.id))}>−1</button>
            <button data-void onClick={() => setSales((was) => voidSale(was, s.id))}>Void</button>
          </li>
        )}</For>
      </ul>
      <table>
        <tbody>
          <Index each={day().departments}>{(d) => (
            <tr data-dept-row>
              <td data-dept-name>{d().name}</td>
              <td data-dept-items>{d().items}</td>
              <td data-dept-takings>{d().takings}</td>
              <td data-dept-share>{d().share}</td>
              <td>
                <input data-dept-discount onInput={(e) => { typed[d().name] = e.currentTarget.value; }} />
                <button data-dept-apply onClick={() => apply(d().name)}>Apply</button>
              </td>
            </tr>
          )}</Index>
        </tbody>
      </table>
      <p>Takings <span data-takings>{day().takings}</span> — leading <span data-leader>{day().leader}</span></p>
      <button data-close onClick={closeDay}>Close the day</button>
      <p data-status>{status}</p>
      <ol>
        <For each={days()}>{(d, i) => (
          <li data-closed>
            <span data-closed-day>Day {i() + 1}</span>
            <span data-closed-takings>{figures(d.sales, discounts()).takings}</span>
            <span data-closed-leader>{figures(d.sales, discounts()).leader}</span>
          </li>
        )}</For>
      </ol>
    </div>
  );
}

// The reference implementation of t-day-takings for solid.
//
// The component holds the sales, the closed days and the form; every figure on the
// page is worked out from those by src/lib/takings.ts, and the closed days are
// read from and written to src/lib/store.ts.
import { createMemo, createSignal, For, Index } from 'solid-js';
import type { JSX } from 'solid-js';
import { DEPARTMENTS, figures, less, lineTotal, more, parse, ringUp, serialise, voidSale, type ClosedDay, type Sale } from './lib/takings';
import { read, write } from './lib/store';

export function DayTakings(): JSX.Element {
  const kept = parse(read());
  const status = kept === null ? 'the closed days could not be read' : '';
  const [sales, setSales] = createSignal<Sale[]>([]);
  const [days, setDays] = createSignal<ClosedDay[]>(kept ?? []);
  const [dept, setDept] = createSignal<string>('Bakery');
  const [item, setItem] = createSignal('');
  const [qty, setQty] = createSignal('');
  const [price, setPrice] = createSignal('');
  const day = createMemo(() => figures(sales()));

  const ring = () => {
    const next = ringUp(sales(), dept(), item(), qty(), price());
    if (next === null) return;
    setSales(next);
    setItem('');
    setQty('');
    setPrice('');
  };

  const closeDay = () => {
    if (sales().length === 0) return;
    const next = [...days(), { sales: sales() }];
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
            <span data-sale-total>{lineTotal(s)}</span>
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
            </tr>
          )}</Index>
        </tbody>
      </table>
      <p>Takings <span data-takings>{day().takings}</span> — leading <span data-leader>{day().leader}</span></p>
      <button data-close onClick={closeDay}>Close the day</button>
      <p data-status>{status}</p>
      <ol>
        <For each={days()}>{(d, i) => {
          const f = figures(d.sales);
          return (
            <li data-closed>
              <span data-closed-day>Day {i() + 1}</span>
              <span data-closed-takings>{f.takings}</span>
              <span data-closed-leader>{f.leader}</span>
            </li>
          );
        }}</For>
      </ol>
    </div>
  );
}

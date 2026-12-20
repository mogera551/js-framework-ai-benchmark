// THE NEGATIVE CONTROL of t-department-discount: the discount added the plain way, a closed
// day worked out under the discounts standing now. It passes the shipped tests and fails
// the points the core set alone holds.
// The reference implementation of t-department-discount for react.
//
// The component holds the sales, the discounts, the closed days and the form;
// every figure on the page is worked out from those by src/lib/takings.ts. A day is
// closed with the discounts that stood, so a closed day's figures never follow the
// discounts set afterwards, and the closed days are read from and written to
// src/lib/store.ts.
import { useState } from 'react';
import {
  DEPARTMENTS, NO_DISCOUNTS, discountOf, figures, less, lineTotal, more, parse, ringUp, serialise, voidSale,
  type ClosedDay, type Department, type Discounts, type Sale,
} from './lib/takings';
import { read, write } from './lib/store';

const opening = (): { days: ClosedDay[]; status: string } => {
  const days = parse(read());
  return days === null ? { days: [], status: 'the closed days could not be read' } : { days, status: '' };
};

export function DayTakings() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [discounts, setDiscounts] = useState<Discounts>({ ...NO_DISCOUNTS });
  const [typed, setTyped] = useState<Record<Department, string>>({ Bakery: '', Dairy: '', Produce: '' });
  const [kept] = useState(opening);
  const [days, setDays] = useState<ClosedDay[]>(kept.days);
  const [dept, setDept] = useState<string>('Bakery');
  const [item, setItem] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');

  const ring = () => {
    const next = ringUp(sales, dept, item, qty, price);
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
    if (sales.length === 0) return;
    const next = [...days, { sales, discounts }];
    write(serialise(next));
    setDays(next);
    setSales([]);
  };

  const day = figures(sales, discounts);

  return (
    <div data-app>
      {DEPARTMENTS.map((d) => (
        <label key={d}><input type="radio" name="dept" data-dept value={d} checked={dept === d} onChange={() => setDept(d)} /> {d}</label>
      ))}
      <input data-item value={item} onChange={(e) => setItem(e.target.value)} />
      <input data-qty value={qty} onChange={(e) => setQty(e.target.value)} />
      <input data-price value={price} onChange={(e) => setPrice(e.target.value)} />
      <button data-ring onClick={ring}>Ring up</button>
      <ul>
        {sales.map((s) => (
          <li key={s.id} data-sale>
            <span data-sale-item>{s.item}</span>
            <span data-sale-dept>{s.dept}</span>
            <span data-sale-qty>{s.qty}</span>
            <span data-sale-total>{lineTotal(s, discounts)}</span>
            <button data-more onClick={() => setSales((was) => more(was, s.id))}>+1</button>
            <button data-less onClick={() => setSales((was) => less(was, s.id))}>−1</button>
            <button data-void onClick={() => setSales((was) => voidSale(was, s.id))}>Void</button>
          </li>
        ))}
      </ul>
      <table>
        <tbody>
          {day.departments.map((d) => (
            <tr key={d.name} data-dept-row>
              <td data-dept-name>{d.name}</td>
              <td data-dept-items>{d.items}</td>
              <td data-dept-takings>{d.takings}</td>
              <td data-dept-share>{d.share}</td>
              <td>
                <input data-dept-discount value={typed[d.name]} onChange={(e) => { const v = e.target.value; setTyped((was) => ({ ...was, [d.name]: v })); }} />
                <button data-dept-apply onClick={() => apply(d.name)}>Apply</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Takings <span data-takings>{day.takings}</span> — leading <span data-leader>{day.leader}</span></p>
      <button data-close onClick={closeDay}>Close the day</button>
      <p data-status>{kept.status}</p>
      <ol>
        {days.map((d, i) => {
          const f = figures(d.sales, discounts);
          return (
            <li key={i} data-closed>
              <span data-closed-day>Day {i + 1}</span>
              <span data-closed-takings>{f.takings}</span>
              <span data-closed-leader>{f.leader}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

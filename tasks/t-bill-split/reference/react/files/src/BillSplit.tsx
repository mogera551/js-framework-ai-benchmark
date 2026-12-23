// The reference implementation of t-bill-split for react.
import { useState } from 'react';
import { split, TIPS } from './lib/split';

export function BillSplit() {
  const [bill, setBill] = useState('');
  const [people, setPeople] = useState('1');
  const [percent, setPercent] = useState(10);
  const { tip, total, each, over } = split(bill, people, percent);

  return (
    <div data-app>
      <label>Bill <input data-bill value={bill} onChange={(e) => setBill(e.target.value)} /></label>
      <label>People <input data-people value={people} onChange={(e) => setPeople(e.target.value)} /></label>
      {TIPS.map((t) => (
        <label key={t}><input type="radio" name="tip" data-tip value={t} checked={percent === t} onChange={() => setPercent(t)} /> {t}%</label>
      ))}
      <p>Tip <span data-tip-amount>{tip}</span></p>
      <p>Total <span data-total>{total}</span></p>
      <p>Each pays <span data-each>{each}</span></p>
      <p>Left over <span data-over>{over}</span></p>
    </div>
  );
}

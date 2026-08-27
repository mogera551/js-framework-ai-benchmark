// The reference implementation of t-open-tab for react.
//
// The effect that loads a tab's contents carries a cleanup, and that cleanup is
// the whole of the norm this task targets. Take it away and every visible test
// still passes: the contents arrive, the panel says ready, Close empties it.
// What breaks is only what happens when the panel the answer was for is not
// there any more — which is what opening another tab does.
import { useEffect, useState } from 'react';
import { loadTab, TABS } from './lib/api';

export function OpenTab() {
  const [open, setOpen] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle');

  useEffect(() => {
    if (open === null) {
      setText('');
      setState('idle');
      return;
    }
    let alive = true;
    setText('');
    setState('loading');
    loadTab(open).then((contents) => {
      if (!alive) return;
      setText(contents);
      setState('ready');
    });
    return () => { alive = false; };
  }, [open]);

  return (
    <div data-app>
      {TABS.map((tab) => (
        <button key={tab.id} data-tab data-tab-id={tab.id} onClick={() => setOpen(tab.id)}>
          {tab.label}
        </button>
      ))}
      <button data-close onClick={() => setOpen(null)}>Close</button>
      <div data-panel>
        <span data-state>{state}</span>
        <span data-text>{text}</span>
      </div>
    </div>
  );
}

// NOT A DELIVERABLE. The negative control for t-open-tab in react: the effect
// that loads a tab s contents has no cleanup, so an answer for a tab that is no
// longer open is written into the panel anyway. That is
// n-late-response-writes-to-gone-view exactly.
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
    setText('');
    setState('loading');
    loadTab(open).then((contents) => {
      setText(contents);
      setState('ready');
    });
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

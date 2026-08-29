// The reference implementation of t-search-books for solid.
//
// Every search is numbered, and an answer is written down only if it is the
// answer to the LATEST question. An answer to a question the reader has already
// typed past is dropped where it lands.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { search } from './lib/api';

export function SearchBooks(): JSX.Element {
  const [term, setTerm] = createSignal('');
  const [answeredFor, setAnsweredFor] = createSignal('');
  const [status, setStatus] = createSignal('ready');
  const [results, setResults] = createSignal<string[]>([]);
  let asked = 0;

  const ask = (next: string) => {
    setTerm(next);
    asked += 1;
    if (next === '') {
      setResults([]);
      setAnsweredFor('');
      setStatus('ready');
      return;
    }
    const mine = asked;
    setStatus('searching');
    void search(next).then((found) => {
      if (mine !== asked) return;
      setResults(found);
      setAnsweredFor(next);
      setStatus('ready');
    });
  };

  return (
    <div data-app>
      <input data-term value={term()} onInput={(e) => ask(e.currentTarget.value)} />
      <span data-for>{answeredFor()}</span>
      <span data-status>{status()}</span>
      <ul>
        <For each={results()}>{(title) => <li data-result>{title}</li>}</For>
      </ul>
    </div>
  );
}

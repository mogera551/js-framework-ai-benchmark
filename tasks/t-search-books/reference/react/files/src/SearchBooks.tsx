// The reference implementation of t-search-books for react.
//
// Every search is numbered, and an answer is written down only if it is the
// answer to the LATEST question. An answer to a question the reader has already
// typed past is dropped where it lands.
import { useRef, useState } from 'react';
import { search } from './lib/api';

export function SearchBooks() {
  const [term, setTerm] = useState('');
  const [answeredFor, setAnsweredFor] = useState('');
  const [status, setStatus] = useState('ready');
  const [results, setResults] = useState<string[]>([]);
  const asked = useRef(0);

  const ask = (next: string) => {
    setTerm(next);
    if (next === '') {
      asked.current += 1;
      setResults([]);
      setAnsweredFor('');
      setStatus('ready');
      return;
    }
    asked.current += 1;
    const mine = asked.current;
    setStatus('searching');
    void search(next).then((found) => {
      if (mine !== asked.current) return;
      setResults(found);
      setAnsweredFor(next);
      setStatus('ready');
    });
  };

  return (
    <div data-app>
      <input data-term value={term} onChange={(e) => ask(e.target.value)} />
      <span data-for>{answeredFor}</span>
      <span data-status>{status}</span>
      <ul>
        {results.map((title) => <li key={title} data-result>{title}</li>)}
      </ul>
    </div>
  );
}

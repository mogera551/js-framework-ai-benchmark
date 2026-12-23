// The reference implementation of t-parcel-lookup for react.
import { useRef, useState } from 'react';
import { track, type Parcel } from './lib/api';

type LookUp = { code: string; standing: '' | 'looking' | 'found' | 'no parcel with this code' | 'could not ask'; parcel?: Parcel };

export function ParcelLookup() {
  const [code, setCode] = useState('');
  const [at, setAt] = useState<LookUp>({ code: '', standing: '' });
  const [found, setFound] = useState<string[]>([]);
  const latest = useRef(0);

  const lookUp = async (typed: string) => {
    const asked = typed.trim();
    if (asked === '') return;
    const mine = ++latest.current;
    setAt({ code: asked, standing: 'looking' });
    try {
      const parcel = await track(asked);
      if (mine !== latest.current) return;
      if (parcel === null) return setAt({ code: asked, standing: 'no parcel with this code' });
      setAt({ code: asked, standing: 'found', parcel });
      setFound((was) => [parcel.code, ...was.filter((c) => c !== parcel.code)]);
    } catch {
      if (mine === latest.current) setAt({ code: asked, standing: 'could not ask' });
    }
  };

  return (
    <div data-app>
      <input data-code value={code} onChange={(e) => setCode(e.target.value)} />
      <button data-look-up onClick={() => lookUp(code)}>Look up</button>
      <p data-standing>{at.standing}</p>
      {at.standing === 'could not ask' && <button data-try-again onClick={() => lookUp(at.code)}>Try again</button>}
      {at.parcel && (
        <section data-parcel>
          <h2 data-parcel-code>{at.parcel.code}</h2>
          <p data-parcel-status>{at.parcel.status}</p>
          <p data-parcel-place>{at.parcel.place}</p>
        </section>
      )}
      {found.map((c) => <button key={c} data-found onClick={() => lookUp(c)}>{c}</button>)}
    </div>
  );
}

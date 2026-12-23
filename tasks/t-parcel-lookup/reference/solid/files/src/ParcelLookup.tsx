// The reference implementation of t-parcel-lookup for solid.
import { createSignal, For, Show } from 'solid-js';
import { track, type Parcel } from './lib/api';

type LookUp = { code: string; standing: '' | 'looking' | 'found' | 'no parcel with this code' | 'could not ask'; parcel?: Parcel };

export function ParcelLookup() {
  const [code, setCode] = createSignal('');
  const [at, setAt] = createSignal<LookUp>({ code: '', standing: '' });
  const [found, setFound] = createSignal<string[]>([]);
  let latest = 0;

  const lookUp = async (typed: string) => {
    const asked = typed.trim();
    if (asked === '') return;
    const mine = ++latest;
    setAt({ code: asked, standing: 'looking' });
    try {
      const parcel = await track(asked);
      if (mine !== latest) return;
      if (parcel === null) return setAt({ code: asked, standing: 'no parcel with this code' });
      setAt({ code: asked, standing: 'found', parcel });
      setFound((was) => [parcel.code, ...was.filter((c) => c !== parcel.code)]);
    } catch {
      if (mine === latest) setAt({ code: asked, standing: 'could not ask' });
    }
  };

  return (
    <div data-app>
      <input data-code value={code()} onInput={(e) => setCode(e.currentTarget.value)} />
      <button data-look-up onClick={() => lookUp(code())}>Look up</button>
      <p data-standing>{at().standing}</p>
      <Show when={at().standing === 'could not ask'}><button data-try-again onClick={() => lookUp(at().code)}>Try again</button></Show>
      <Show when={at().parcel}>{(parcel) => (
        <section data-parcel>
          <h2 data-parcel-code>{parcel().code}</h2>
          <p data-parcel-status>{parcel().status}</p>
          <p data-parcel-place>{parcel().place}</p>
        </section>
      )}</Show>
      <For each={found()}>{(c) => <button data-found onClick={() => lookUp(c)}>{c}</button>}</For>
    </div>
  );
}

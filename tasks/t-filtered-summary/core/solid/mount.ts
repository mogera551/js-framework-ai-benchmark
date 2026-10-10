// The mounting shim for solid.
import { render } from 'solid-js/web';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/FilteredSummary';
const FilteredSummary = ((subject as any).FilteredSummary ?? (subject as any).default) as any;

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const dispose = render(() => FilteredSummary() as never, host);
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { dispose(); host.remove(); },
  };
}

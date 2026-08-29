// The mounting shim for svelte.
import { mount as mountComponent, unmount, tick } from 'svelte';
import FilteredSummary from '../src/lib/FilteredSummary.svelte';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = mountComponent(FilteredSummary, { target: host });
  return {
    host,
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { unmount(instance); host.remove(); },
  };
}

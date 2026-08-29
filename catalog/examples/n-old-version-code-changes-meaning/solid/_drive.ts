// One driving procedure, used from both sides of the version boundary, so a
// difference in the reading is a difference in Solid rather than in how it was
// read.
import { render } from 'solid-js/web';

export function readPanel(panel: () => unknown): string {
  const host = document.createElement('div');
  document.body.appendChild(host);
  let dispose: (() => void) | undefined;
  let shown = '(nothing rendered)';
  try {
    dispose = render(panel as never, host);
    shown = host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
  } finally {
    try { dispose?.(); } catch { /* */ }
    host.remove();
  }
  return shown;
}

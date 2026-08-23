// One reading protocol, used from both sides of the version boundary.
//
// Everything is shared, because a difference in how the two sides are read
// would show up as a difference in the framework. Only the solid-js the
// components import differs, and that is what the aliases in each config decide.
import type { Subject } from './subjects';

export async function readCandidate(
  component: () => unknown,
  subject: Subject,
  render: (code: () => unknown, target: HTMLElement) => () => void,
): Promise<string> {
  const host = document.createElement('div');
  document.body.appendChild(host);
  let dispose: (() => void) | undefined;
  let note: string;
  try {
    dispose = render(component, host);
    await new Promise<void>((r) => setTimeout(r, 0));
    if (subject.click) {
      (host.querySelector('[data-go]') as HTMLButtonElement | null)?.click();
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    await new Promise<void>((r) => setTimeout(r, subject.waitMs ?? 5));
    note = JSON.stringify(host.querySelector('[data-out]')?.textContent ?? '(no data-out)');
  } catch (e) {
    note = 'THREW: ' + (e as Error).message.slice(0, 90);
  } finally {
    try { dispose?.(); } catch { /* */ }
    host.remove();
  }
  return note;
}

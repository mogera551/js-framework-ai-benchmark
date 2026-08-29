// One reading protocol, used from both sides of the version boundary.
//
// The mounting differs — Svelte 4 has a class, Svelte 5 has mount() — so that
// one step is handed in. Everything else is shared, because a difference in how
// the two sides are read would show up as a difference in the framework.
import type { Subject } from './subjects';

export async function readCandidate(
  component: unknown,
  subject: Subject,
  put: (component: unknown, target: HTMLElement, props: Record<string, unknown>) => unknown,
): Promise<string> {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const notes: string[] = [];
  try {
    put(component, host, { ...(subject.props ?? {}) });
    await new Promise<void>((r) => setTimeout(r, 0));
    if (subject.click) {
      (host.querySelector('[data-go]') as HTMLButtonElement | null)?.click();
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    await new Promise<void>((r) => setTimeout(r, 30));
    notes.push(JSON.stringify(host.querySelector('[data-out]')?.textContent ?? '(no data-out)'));
  } catch (e) {
    notes.push('THREW: ' + (e as Error).message.slice(0, 90));
  } finally {
    host.remove();
  }
  return notes.join(' ');
}

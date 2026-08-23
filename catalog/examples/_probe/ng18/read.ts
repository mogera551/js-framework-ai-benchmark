// One reading protocol, used from both sides of the version boundary.
//
// Everything is shared, because a difference in how the two sides are read
// would show up as a difference in the framework. Only the @angular/core the
// candidates import differs, and that is what each config's root decides.
import type { Subject } from './subjects';

export type Driver = {
  create: (component: unknown) => { host: HTMLElement; destroy: () => void; settle: () => Promise<void> };
};

export async function readCandidate(
  component: unknown,
  subject: Subject,
  driver: Driver,
): Promise<string> {
  let note: string;
  let mounted: { host: HTMLElement; destroy: () => void; settle: () => Promise<void> } | undefined;
  try {
    mounted = driver.create(component);
    await mounted.settle();
    if (subject.click) {
      (mounted.host.querySelector('[data-go]') as HTMLButtonElement | null)?.click();
      await mounted.settle();
    }
    await new Promise<void>((r) => setTimeout(r, subject.waitMs ?? 5));
    await mounted.settle();
    note = JSON.stringify(mounted.host.querySelector('[data-out]')?.textContent?.trim() ?? '(no data-out)');
  } catch (e) {
    note = 'THREW: ' + (e as Error).message.slice(0, 90);
  } finally {
    try { mounted?.destroy(); } catch { /* */ }
  }
  return note;
}

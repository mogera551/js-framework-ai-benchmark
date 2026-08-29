// One driving procedure, used from both sides of the version boundary, so a
// difference in the reading is a difference in Angular rather than in how it
// was read. The change-detection provider is the one thing each side supplies
// for itself: Angular 18 calls it provideExperimentalZonelessChangeDetection
// and Angular 20 calls it provideZonelessChangeDetection. Same mode, different
// name.
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';

export async function readPanel(panel: Type<unknown>, zoneless: unknown): Promise<string> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [zoneless as never] });
  const fixture = TestBed.createComponent(panel);
  fixture.detectChanges();
  try { await fixture.whenStable(); } catch { /* a pass may throw */ }
  await new Promise<void>((r) => setTimeout(r, 40));
  try { await fixture.whenStable(); } catch { /* and again */ }
  const shown = (fixture.nativeElement as HTMLElement).querySelector('[data-out]')?.textContent?.trim() ?? '(no data-out)';
  try { fixture.destroy(); } catch { /* */ }
  return shown;
}

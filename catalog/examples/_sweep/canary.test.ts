// The sweep refuses to write a result unless it can still see this.
//
// Two things are checked, because a tap can fail in two ways. The first is a
// diagnostic printed straight to the console, which any tap would catch. The
// second is one printed while a test holds a spy over the console with an
// implementation that discards — which is what every behavior test in this
// catalog does, and which an ordinary tap would silently miss. A sweep that
// passed only the first check would report a whole framework as silent and look
// exactly as convincing doing it.
import { describe, it, expect, vi } from 'vitest';

describe('the runtime sweep can hear', () => {
  it('hears a diagnostic printed plainly', () => {
    console.error('CANARY-PLAIN the sweep checking it can hear');
    expect(true).toBe(true);
  });

  it('hears a diagnostic printed while the console is spied and silenced', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    console.error('CANARY-SILENCED the sweep checking it can hear through a spy');
    spy.mockRestore();
    expect(true).toBe(true);
  });

  it('hears a warning as well as an error', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    console.warn('CANARY-WARN the sweep checking it can hear a warning');
    spy.mockRestore();
    expect(true).toBe(true);
  });
});

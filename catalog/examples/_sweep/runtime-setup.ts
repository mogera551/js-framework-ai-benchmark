// The instrument for §5.2-I's runtime route: "executing the violation examples
// in the framework development mode and observing whether a diagnostic naming
// the violated norm is emitted".
//
// The hard part is that the behavior tests silence the console on purpose —
// they read the interface, not the log, and a diagnostic printed a thousand
// times over would drown the run. So a sweep that reads stderr measures the
// silencing, not the framework, and writes "silent" over a framework that was
// talking. That is the same false negative this audit has walked into four
// times under other names.
//
// The first attempt at a tap here made console.error an accessor and wrapped
// whatever was assigned over it. It failed its own canary: vi.spyOn redefines
// the property outright and the accessor went with it. So the tap sits one
// level up instead. vi.spyOn is wrapped, and every spy it hands out over
// console.error or console.warn keeps a record of what it was called with -
// which the spy does anyway, in spy.mock.calls, whether or not its
// implementation throws the message away. The only care needed is that
// mockRestore and mockReset clear that record, so those are wrapped too and the
// calls are taken before they go.
//
// One JSON file per test file, because each runs in its own worker. Read by
// tools/measure-runtime.mjs, which refuses to write a result unless
// _sweep/canary.test.ts came through.
import { beforeEach, afterEach, afterAll, vi } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });

type Entry = { file: string; test: string; diagnostics: string[] };

const sink: string[] = [];

function one(a: unknown): string {
  if (a instanceof Error) return a.name + ': ' + a.message;
  if (typeof a === 'string') return a;
  try { return JSON.stringify(a); } catch { return String(a); }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnySpy = {
  mock: { calls: unknown[][] };
  mockRestore: () => unknown;
  mockReset: () => unknown;
  mockClear: () => unknown;
};

/** Console spies handed out during the current test, and how much of each has been read. */
const watched = new Map<AnySpy, { channel: string; taken: number }>();

function harvest(spy: AnySpy) {
  const state = watched.get(spy);
  if (!state) return;
  const calls = spy.mock?.calls ?? [];
  for (let i = state.taken; i < calls.length; i++) {
    sink.push(`${state.channel}: ${calls[i].map(one).join(' ')}`);
  }
  state.taken = calls.length;
}

const realSpyOn = vi.spyOn.bind(vi) as (...args: any[]) => AnySpy;

(vi as any).spyOn = (target: any, key: any, ...rest: any[]) => {
  const spy = realSpyOn(target, key, ...rest);
  if (target === console && (key === 'error' || key === 'warn')) {
    watched.set(spy, { channel: key, taken: 0 });
    // These three throw the record away, so what they were going to throw away
    // is read first.
    for (const name of ['mockRestore', 'mockReset', 'mockClear'] as const) {
      const original = (spy[name] as () => unknown).bind(spy);
      (spy as any)[name] = () => { harvest(spy); return original(); };
    }
  }
  return spy;
};

// A diagnostic printed while nobody is spying still has to be seen, so the
// plain console is tapped as well. Between the two, every call is caught: this
// one when the property is the real function, the wrapper above when it is not.
for (const channel of ['error', 'warn'] as const) {
  const original = console[channel].bind(console);
  const tapped = (...args: unknown[]) => {
    sink.push(`${channel}: ${args.map(one).join(' ')}`);
    return original(...args);
  };
  console[channel] = tapped as typeof console.error;
}

const entries: Entry[] = [];
let currentFile = 'unknown';
let currentTest = 'unknown';

beforeEach((ctx) => {
  sink.length = 0;
  watched.clear();
  currentTest = ctx.task.name;
  currentFile = ctx.task.file?.name ?? 'unknown';
});

afterEach(() => {
  // Anything a spy is still holding at the end of the test.
  for (const spy of watched.keys()) harvest(spy);
  entries.push({ file: currentFile, test: currentTest, diagnostics: [...sink] });
  sink.length = 0;
  watched.clear();
});

afterAll(() => {
  const name = currentFile.replace(/[\\/:]/g, '_') + '.json';
  writeFileSync(join(outDir, name), JSON.stringify(entries, null, 2) + '\n');
});

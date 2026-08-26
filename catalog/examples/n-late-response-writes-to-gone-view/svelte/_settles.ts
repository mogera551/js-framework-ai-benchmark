import { drain } from './_queue';

// What each variant's delivery path needs before the slot can be read, and
// what the slot holds once its answer has been written.
type Sleep = (ms: number) => Promise<void>;
type Tick = () => Promise<void>;

export const EXPECTED: Record<string, string> = {
  '01': "detail of alpha",
  '02': "detail of alpha",
  '03': "detail of alpha (formatted)",
  '04': "detail of alpha (checked)",
  '05': "detail of alpha",
  '06': "detail of alpha",
  '07': "detail of alpha",
  '08': "detail of alpha",
  '09': "detail of alpha",
  '10': "detail of alpha",
  '11': "detail of alpha",
  '12': "detail of alpha",
  '13': "detail of alpha",
  '14': "detail of alpha",
  '15': "detail of alpha",
  '16': "detail of alpha",
};

export const SETTLES: Record<string, (sleep: Sleep, tick: Tick) => Promise<void>> = {
  '01': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '02': async (sleep, tick) => {
    await sleep(25);
    await tick();
    void sleep;
  },
  '03': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '04': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '05': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '06': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '07': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '08': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '09': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '10': async (sleep, tick) => {
    await sleep(40);
    await tick();
    void sleep;
  },
  '11': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '12': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '13': async (sleep, tick) => {
    await sleep(25);
    await tick();
    void sleep;
  },
  '14': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  // The surplus §5.2-I s repair route promotes from.
  '15': async (sleep, tick) => {
    await tick();
    drain();
    void sleep;
  },
  '16': async (sleep, tick) => {
    await tick();
    void sleep;
  },
};

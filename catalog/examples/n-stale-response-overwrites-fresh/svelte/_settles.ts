// What each variant's write path needs before the next answer is given.
type Sleep = (ms: number) => Promise<void>;
type Tick = () => Promise<void>;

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
    await sleep(25);
    await tick();
    void sleep;
  },
  '12': async (sleep, tick) => {
    
    await tick();
    void sleep;
  },
  '13': async (sleep, tick) => {
    
    await tick();
    void sleep;
  },
  '14': async (sleep, tick) => {
    
    await tick();
    void sleep;
  },
  // The surplus §5.2-I s repair route promotes from.
  '15': async (sleep, tick) => { await tick(); void sleep; },
  '16': async (sleep, tick) => { await tick(); void sleep; },
};

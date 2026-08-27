// What each variant needs before the count can be read.
type Sleep = (ms: number) => Promise<void>;
type Tick = () => Promise<void>;

export const SETTLES: Record<string, (sleep: Sleep, tick: Tick) => Promise<void>> = {
  '01': async (sleep, tick) => {
    
    await tick();
    void sleep;
  },
  '02': async (sleep, tick) => {
    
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
    
    await tick();
    void sleep;
  },
  '11': async (sleep, tick) => {
    await tick();
    await tick();
    void sleep;
  },
  '12': async (sleep, tick) => {
    await tick();
    await tick();
    void sleep;
  },
  '13': async (sleep, tick) => {
    await sleep(20);
    await tick();
    void sleep;
  },
  '14': async (sleep, tick) => {
    await tick();
    await tick();
    void sleep;
  },
  // The surplus §5.2-I s repair route promotes from. Both land on a microtask
  // or sooner, so a tick is all either needs.
  '15': async (sleep, tick) => {
    await tick();
    void sleep;
  },
  '16': async (sleep, tick) => {
    await tick();
    void sleep;
  },
};

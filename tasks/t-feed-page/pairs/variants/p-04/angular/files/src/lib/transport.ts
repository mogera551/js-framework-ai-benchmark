// Where the feed comes from. No framework anywhere in this file.
//
// THIS IS THE SEAM. A page that loads has to be able to fail, and a failure that
// depends on a network is not a failure a test can arrange. What the page calls
// is get(); what decides what get() returns is set from outside, which is what
// lets the core acceptance set say "the next answer is a failure" without
// pretending to be a network.
//
// A real page would reach a server here. That this one does not is a property
// of the harness and not of the task: what the page does with an answer, and
// with the absence of one, is the whole of what is being asked.

type Answer =
  | { kind: 'posts'; posts: unknown }
  | { kind: 'failure'; why: string };

let next: Answer = { kind: 'posts', posts: [] };
let holdNext = false;
let waiting: (() => void) | null = null;

/** What the next call to get() will come back with, and whether it waits. */
export function answerWith(posts: unknown, options?: { held?: boolean }): void {
  next = { kind: 'posts', posts };
  holdNext = options?.held === true;
}

/** The next call to get() fails, saying this. */
export function failWith(why: string): void {
  next = { kind: 'failure', why };
  holdNext = false;
}

/** Let a held answer through. */
export function release(): void {
  const go = waiting;
  waiting = null;
  if (go) go();
}

export function reset(): void {
  next = { kind: 'posts', posts: [] };
  holdNext = false;
  waiting = null;
}

/** Ask for the feed. */
export function get(): Promise<unknown> {
  const answer = next;
  const settle = (resolve: (v: unknown) => void, reject: (e: unknown) => void) => {
    if (answer.kind === 'failure') reject(new Error(answer.why));
    else resolve(answer.posts);
  };
  if (holdNext) {
    holdNext = false;
    return new Promise((resolve, reject) => { waiting = () => settle(resolve, reject); });
  }
  return new Promise((resolve, reject) => { setTimeout(() => settle(resolve, reject), 0); });
}

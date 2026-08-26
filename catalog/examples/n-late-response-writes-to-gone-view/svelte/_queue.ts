// The queue variant 15 puts its write on, and the drain the test calls through
// SETTLES. It is module-level because that is what makes it outlive the part
// that pushed onto it — which is the path this example is about.
export const queue: Array<() => void> = [];
export const drain = () => { while (queue.length) queue.shift()!(); };

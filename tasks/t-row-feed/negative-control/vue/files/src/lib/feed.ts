// The source the watched rows listen to. No framework anywhere in this file.
//
// Subscribing hands back the function that undoes it. What a caller does with
// that function is the caller's business, and this file has no way to tell.
//
// EACH SUBSCRIPTION IS ITS OWN, even when two callers hand in the same function.
// The first version of this file kept the listeners in a Set, which collapsed
// two watched rows into one whenever the natural implementation gave both the
// same callback — and the natural implementation does, because the callback is
// "add one to the count". A correct implementation failed the task's own
// assertion that two watched rows answer twice. That is a property of the
// source, not of the framework, and the source is what this task ships.

type Listener = () => void;

const listeners: { fn: Listener }[] = [];

export function subscribe(listener: Listener): () => void {
  const entry = { fn: listener };
  listeners.push(entry);
  return () => {
    const at = listeners.indexOf(entry);
    if (at >= 0) listeners.splice(at, 1);
  };
}

export function pulse(): void {
  for (const entry of [...listeners]) entry.fn();
}

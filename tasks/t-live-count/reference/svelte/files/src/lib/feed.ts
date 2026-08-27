// The source the panel listens to while it is open. No framework anywhere in
// this file.
//
// Subscribing hands back the function that undoes it. What a caller does with
// that function is the caller's business, and this file has no way to tell.

type Listener = () => void;

const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function pulse(): void {
  for (const listener of [...listeners]) listener();
}

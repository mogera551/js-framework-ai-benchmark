// The two mechanisms the surplus examples of §5.2-I use. They are here rather
// than inside the components because both have to outlive the component that
// started them — which is the whole point of the norm — and because a Svelte
// single-file component has nowhere to put a module-level generator that its
// own trigger can also reach.
let notify: (() => void) | null = null;

/** Yields once each time the world says so. */
export async function* source(): AsyncGenerator<string> {
  for (;;) {
    await new Promise<void>((r) => { notify = r; });
    yield 'tick';
  }
}

export const wake = () => { notify?.(); };

/** Everything that wants a turn when the pump runs. */
export const pump = new Set<() => void>();

export const runPump = () => { for (const work of [...pump]) work(); };

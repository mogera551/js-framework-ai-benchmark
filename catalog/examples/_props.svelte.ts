// A reactive props object for the Svelte behavior tests.
//
// Svelte's mount() takes props once; to change one the way a parent would, the
// object handed in has to be reactive, and $state only works in a .svelte or
// .svelte.ts module. Hence this file rather than a helper in _harness-svelte.ts.
export function reactiveProps<T extends object>(initial: T): T {
  const props = $state({ ...initial });
  return props as T;
}

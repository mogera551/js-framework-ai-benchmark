// A reactive value outside any component, for the effect-root example to
// watch. A .svelte.ts module so that runes work in it.
export const pulse = $state({ count: 0 });

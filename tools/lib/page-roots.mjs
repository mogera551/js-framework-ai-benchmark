// Where a page also goes, by framework, and which mounts read it (audit §259).
//
// §4.5-c (0.9) asks a core set to accept every reading the prompt, the shipped
// tests and the starting repository leave open. For a task whose starting
// repository does not hold the module its core mount imports, the prompt names
// that module only in the tree listing tools/push-bundle.mjs appends, and the
// scaffold's own root component is a second reading — the one Stage 5's sonnet
// half took on every first submission of react's and solid's t-saved-notes. Such
// a mount reads both and keeps the one whose mount shows the page's root.
//
// tools/fallback-mounts.mjs wrote the mounts from this table and
// tools/check-tasks.mjs holds them to it.

/** The scaffold's root component per framework: the glob a mount loads it by, and its named export. */
export const PAGE_ROOTS = {
  react: { glob: '../src/App.{tsx,ts,jsx,js}', name: 'App' },
  solid: { glob: '../src/App.{tsx,ts,jsx,js}', name: 'App' },
  vue: { glob: '../src/App.vue', name: null },
  svelte: { glob: '../src/routes/+page.svelte', name: null },
  angular: { glob: '../src/app/app.ts', name: 'App' },
};

/**
 * Tasks whose mounts keep reading the listed module alone, with the reason. A
 * hydration mount hydrates server output rendered from the listed module, and no
 * other component can hydrate it (0.9 carry-forward).
 */
export const PAGE_ROOT_EXCLUDED = new Map([
  ['t-stamp-page', 'its mount hydrates server output rendered from the listed module, which no other component can hydrate'],
]);

/** The line a rewritten mount carries, by which the rewrite and its check recognise it. */
export const PAGE_ROOT_MARK = 'THE PAGE IS READ FROM WHICHEVER OF TWO MODULES HOLDS IT';

/** The page's root as every prompt of those tasks names it. */
export const PAGE_SELECTOR = '[data-app]';

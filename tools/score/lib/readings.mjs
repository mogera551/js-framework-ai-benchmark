// The scoring readings (audit §256): where the specification leaves a state the
// scorer must decide, what the user decided for 0.9 before any Stage 5 result was
// seen (§0.2-4), and the identity of the instruments §6.4's diff_id and resolver_id
// rows carry on the registry's side (the formatting-only scanner and the static
// resolver). They live in the registry object beside the Stage 4 readings
// (catalog/registry-<v>.json's `readings`, frozen as registry@v), and the scorer
// carries the same text, so the report names what it applied. tools/freeze-components.mjs
// and tools/score/score.mjs read this one list: the two cannot drift apart.
export const SCORING_READINGS = {
  model_axis: "every view, axis, guard, gate, cap and composite is computed per framework × model point, and a framework's published value is the uniform mean over its points with the between-model variance beside it; B's knots are taken over the frameworks' counts, each the mean of its points' (audit §256, 2-1)",
  r_chain: 'a trap run survives where it is green with no hint.given and R1 to R5 hold; R4 reads the assertions the negative control fails, R5 no new regression in the decisive submission (audit §256, 2-2)',
  empty_gold_set: 'a norm whose gold set is empty for a framework is untrapped there (cause: no gold document), and leaves the trapped set and its sum (audit §256, 2-3)',
  b_count: "B counts the tokens, in the frozen tokenizer, of the files a run created or changed relative to its starting tree, under src/ and in the extensions ts, tsx, js, jsx, vue, svelte and html, less the excluded test files (the set E less the reinstated R of §2.2) and the given modules, at their final content; a test file the run writes itself is outside E and is counted (audit §256, 2-4)",
  shipped_tests: "a test file the frozen scaffold ships is a shipped test of the starting repository and is left out wherever shipped tests are: at 0.9 Angular's src/app/app.spec.ts, the only one (audit §256, 2-5)",
  r3_neighbour: 'R3 fails where a superseded neighbour of the gold set was opened in the unhinted phase (audit §256, 2-6)',
  aoi_zero: 'AOI(0) is pass@1 under C0 over the generation pool, Generation L1 to L3, and is not P (audit §256, 2-7)',
  ci: "confidence intervals are percentile bootstraps, 2,000 resamples at a fixed seed and the 2.5 and 97.5 percentiles, over the runs of each unit (variants pooled); R's are t-intervals over the trapped norms with m − 1 degrees of freedom; a value a floor imposed as 0 and a demoted axis carry none (audit §256, 2-8)",
  f_zero: 'F is published as 0: each class is below κ_R and contributes 0 to the deduction (audit §256, 2-9)',
  formatting_scanner: "the formatting-only property of diff_id (§6.4) is decided by tools/score/lib/formatting.mjs: the whitespace class is Unicode White_Space with U+200B, U+FEFF and U+00AD; the read encoding is UTF-8; the quoted regions are string literals, template literals and JSX text nodes, read by the TypeScript parser in .ts, .tsx, .js, .jsx, .mjs, .cjs, .mts and .cts files and in the script blocks of .vue and .svelte, and string literals in .json; the other text types a task ships (.md, .txt, .css, .html, .svg, extensionless files) have none; a file type outside that list has no verdict and a binary difference is never formatting-only (audit §256)",
  resolver: "the static resolver of resolver_id (§2.2's reinstatement) reads the literal specifiers of imports, re-exports, requires and dynamic imports, resolved against the importing file and the scaffold aliases @/ (src/) and $lib/ (src/lib/); a bare specifier names a package and is no edge; an import or require whose specifier is computed, inside a change hunk of a module the run wrote, is an unresolved edge and reinstates the excluded tests the run touched; R is the least fixed point (tools/score/lib/resolve.mjs; audit §256)",
};

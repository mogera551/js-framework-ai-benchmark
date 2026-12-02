// The scoring readings (audit §256): where the specification leaves a state the
// scorer must decide, what the user decided for 0.9 before any Stage 5 result was
// seen (§0.2-4). They live in the registry object beside the Stage 4 readings
// (catalog/registry-<v>.json's `readings`, frozen as registry@v), and the scorer
// carries the same text, so the report names what it applied. tools/freeze-components.mjs
// and tools/score/score.mjs read this one list: the two cannot drift apart.
export const SCORING_READINGS = {
  model_axis: "every view, axis, guard, gate, cap and composite is computed per framework × model point, and a framework's published value is the uniform mean over its points with the between-model variance beside it; B's knots are taken over the frameworks' counts, each the mean of its points' (audit §256, 2-1)",
  r_chain: 'a trap run survives where it is green with no hint.given and R1 to R5 hold; R4 reads the assertions the negative control fails, R5 no new regression in the decisive submission (audit §256, 2-2)',
  empty_gold_set: 'a norm whose gold set is empty for a framework is untrapped there (cause: no gold document), and leaves the trapped set and its sum (audit §256, 2-3)',
  b_count: "B counts the tokens, in the frozen tokenizer, of the files a run created or changed relative to its starting tree, under src/ and in the code extensions, less the test files and the given modules (audit §256, 2-4)",
  shipped_tests: 'a test file the frozen scaffold ships is a shipped test of the starting repository and is left out wherever shipped tests are (audit §256, 2-5)',
  r3_neighbour: 'R3 fails where a superseded neighbour of the gold set was opened in the unhinted phase (audit §256, 2-6)',
  aoi_zero: 'AOI(0) is pass@1 under C0 over the generation pool, Generation L1 to L3, and is not P (audit §256, 2-7)',
  ci: "confidence intervals are percentile bootstraps over the runs of each unit (variants pooled); R's are t-intervals over the trapped norms with m − 1 degrees of freedom; a value a floor imposed as 0 and a demoted axis carry none (audit §256, 2-8)",
  f_zero: 'F is published as 0: each class is below κ_R and contributes 0 to the deduction (audit §256, 2-9)',
};

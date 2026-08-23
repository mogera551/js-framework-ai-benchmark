// The lint Angular itself submits, at its error-prevention tier.
//
// angular-eslint's recommended layer is Angular's own correctness advice — the
// same altitude as eslint-plugin-react-hooks for react, vue's flat/essential,
// eslint-plugin-svelte's flat/recommended and eslint-plugin-solid's typescript
// configuration. All five frameworks are asked the same question rather than
// one of them being asked a harder one.
//
// Inline templates are linted too, through angular-eslint's processor, because
// in Angular a great deal of what these norms are about lives in the template
// rather than in the class. An extracted template gets a virtual path under the
// .ts file it came from, which is why the html pattern matches anywhere.
//
// Which files are linted is decided on the command line rather than here:
//
//   cd _nglint && npx eslint --config eslint.config.mjs "../n-*/angular/**/*.ts"
//
// This workspace exists because angular-eslint 20 declares support for eslint 8
// and 9, and the catalog workspace runs eslint 10 — under which angular-eslint's
// processor crashes inside eslint-scope before any rule is reached. Downgrading
// the shared eslint would change what the other four frameworks are measured
// with, which is worse than running Angular's lint at the version it supports.
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  {
    files: ['**/*.ts'],
    extends: [...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended],
  },
);

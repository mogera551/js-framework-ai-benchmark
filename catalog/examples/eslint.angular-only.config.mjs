// The lint Angular itself submits, at its error-prevention tier.
//
// angular-eslint's tsAll/templateAll would include stylistic and naming rules;
// what is loaded here is its recommended layer, which is Angular's own
// correctness advice - the same altitude as eslint-plugin-react-hooks for
// react, vue's flat/essential, eslint-plugin-svelte's flat/recommended and
// eslint-plugin-solid's typescript configuration. All five frameworks are asked
// the same question rather than one of them being asked a harder one.
//
// Templates are linted too, because in Angular a great deal of what these norms
// are about lives in the template rather than the class.
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  {
    // The canary is linted alongside the examples on purpose. angular-eslint
    // returning nothing over 365 files is only a reading if the same run can be
    // shown to see something; _probe/ng-lint-canary holds a component the rules
    // do object to.
    files: ['n-*/angular/**/*.ts', '_probe/ng-lint-canary/**/*.ts'],
    extends: [...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {},
  },
  {
    // The processor gives an extracted inline template a virtual path under the
    // .ts file it came from, so the pattern has to match anywhere rather than
    // under n-*/angular.
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended],
    rules: {},
  },
  {
    ignores: [
      'node_modules/**', '_v18/**', '_vue33/**', '_svelte4/**', '_solid15/**', '_ng18/**',
      '**/*.vue', '**/*.svelte', '**/*.tsx', '**/*.mjs', '**/*.js',
    ],
  },
);

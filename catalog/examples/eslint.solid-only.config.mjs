// The lint Solid itself submits, at its error-prevention tier.
//
// eslint-plugin-solid's recommended configuration is its correctness layer -
// reactivity that will not track, JSX that will not do what it looks like -
// which is the same altitude as eslint-plugin-react-hooks for react, vue's
// flat/essential and eslint-plugin-svelte's flat/recommended. So all four
// frameworks are asked the same question rather than one of them being asked a
// harder one.
//
// The typescript-eslint parser is supplied for the .tsx files and none of its
// rules are enabled, so what this measures is Solid's own advice and not a
// TypeScript baseline.
import solid from 'eslint-plugin-solid/configs/typescript';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['n-*/solid/**/*.tsx'],
    ...solid,
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    ignores: [
      'node_modules/**', '_v18/**', '_vue33/**', '_svelte4/**', '_solid15/**',
      '**/*.vue', '**/*.svelte', '**/*.mjs', '**/*.js',
    ],
  },
];

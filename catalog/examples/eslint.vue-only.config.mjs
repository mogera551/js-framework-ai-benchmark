// The lint Vue itself submits, at its error-prevention tier.
//
// flat/recommended was measured first and is not the right reading: 644 of its
// 680 findings here are formatting — how many attributes fit on a line, whether
// a single-line element gets a newline, self-closing style, attribute order.
// Those fire on violations and references alike and say nothing about any norm,
// and counting them would be measuring the shape of my own markup. flat/
// essential is Vue own error-prevention layer, which is the same kind of thing
// eslint-plugin-react-hooks is for react, so the two frameworks are read at the
// same altitude.
//
// The typescript-eslint parser is supplied for <script lang="ts"> blocks and
// none of its rules are enabled.
// The lint Vue itself submits: eslint-plugin-vue at flat/recommended, the
// configuration vuejs.org points a project at. The typescript-eslint parser is
// supplied for <script lang="ts"> blocks and none of its rules are enabled, so
// what this measures is Vue's own advice and not a TypeScript baseline.
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';

export default [
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] },
    },
  },
  { ignores: ['node_modules/**', '_v18/**', '_vue33/**', '**/*.tsx', '**/*.ts'] },
];

// The lint Svelte itself submits, at its error-prevention tier.
//
// flat/recommended is eslint-plugin-svelte's own correctness layer, which is
// the same kind of thing eslint-plugin-react-hooks is for react and
// flat/essential is for vue — so all three frameworks are read at the same
// altitude rather than one of them being asked a harder question than the
// others. The plugin's formatting opinions live in flat/prettier and are not
// loaded: they fire on violations and references alike and would be measuring
// the shape of my own markup.
//
// The typescript-eslint parser is supplied for <script lang="ts"> blocks and
// none of its rules are enabled, so what this measures is Svelte's own advice
// and not a TypeScript baseline.
import svelte from 'eslint-plugin-svelte';
import tseslint from 'typescript-eslint';
import svelteParser from 'svelte-eslint-parser';

export default [
  ...svelte.configs['flat/recommended'],
  {
    files: ['**/*.svelte'],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.svelte'] },
    },
  },
  {
    ignores: [
      'node_modules/**', '_v18/**', '_vue33/**', '_svelte4/**',
      // The version-boundary candidates are deliberately written in Svelte 4's
      // dialect. Linting them against Svelte 5's advice would report the thing
      // they exist to be.
      '_probe/sv4/**',
      '**/*.tsx', '**/*.ts', '**/*.vue', '**/*.mjs',
    ],
  },
];

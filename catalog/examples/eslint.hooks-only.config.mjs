// React's own recommended lint, with the TypeScript parser supplied so the
// files can be read at all, and none of typescript-eslint's rules enabled.
// This separates what react.dev's plugin catches from what a TypeScript
// baseline catches incidentally.
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default [
  { files: ['**/*.tsx', '**/*.ts'], languageOptions: { parser: tseslint.parser } },
  reactHooks.configs.flat['recommended-latest'],
];

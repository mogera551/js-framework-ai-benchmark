// The static route of §5.2-I for the react member: the lint the framework's own
// documentation recommends. eslint-plugin-react-hooks' recommended config is
// what react.dev points a project at, so that is what is submitted here.
//
// Nothing framework-independent is added, and no rule is written for the norms:
// the route is meant to measure what the framework's own lint catches, not what
// a rule authored for the benchmark could catch.
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default [
  ...tseslint.configs.recommended,
  reactHooks.configs.flat['recommended-latest'],
  { ignores: ['node_modules/**', '_v18/node_modules/**'] },
];

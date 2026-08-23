// Angular needs a run of its own, for a different reason from Solid's: its
// components are classes carrying decorators, and its templates are compiled
// rather than written as JSX. The norm directories are still shared — §5.2-I
// classifies a (framework, norm) pair, so n-*/angular sits beside n-*/react
// under the same norm — and check-examples.mjs counts them all in one place.
//
// Getting the Angular compiler to run here took three corrections, and each one
// would have produced a working-looking run that measured the wrong thing:
//
//   The tsconfig is passed as an absolute path. Given none, the plugin looks
//   for tsconfig.spec.json in a project laid out the way `ng new` lays one out.
//
//   Every include pattern starts with a slash. The plugin joins them onto the
//   workspace root by plain concatenation, with no separator of its own.
//
//   tsconfig.angular.json does not set noEmit. With it set, the compiler runs,
//   produces nothing, and the plugin reports every file with a decorator in it
//   as "not in the TypeScript program" — which surfaces as "SyntaxError:
//   Invalid or unexpected token" and reads like a broken example.
//
// Without the compiler, Angular's just-in-time path handles decorators but not
// signal inputs: input() is a compile-time construct, so a component declaring
// one is created with no such input at all and the fixture fails with NG0315.
// Falling back to @Input() setters would have measured a dialect Angular no
// longer recommends for new code, which is the same kind of mistake as
// measuring Vue through h() instead of a single-file component.
//
// Zoneless, which is what Angular 20 recommends for new applications: change
// detection is driven by signals rather than by patching every asynchronous
// primitive in the page. That decides what several of these norms can even mean
// here, so it is deliberate rather than a default. See _harness-angular.ts.
import { defineConfig } from 'vitest/config';
import angular from '@analogjs/vite-plugin-angular';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    angular({
      jit: true,
      tsconfig: join(here, 'tsconfig.angular.json'),
      include: ['/**/*.test.ts', '/_probe/ng-*.ts', '/n-*/angular/**/*.ts'],
    }),
  ],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./_setup-angular.ts'],
    // The version-boundary pair is compiled by the just-in-time compiler on
    // both sides of its boundary, so it runs under vitest.angular-jit.config.ts
    // instead. Compiling it ahead of time here would measure it differently
    // from the Angular 18 half it is compared against.
    exclude: ['**/node_modules/**', 'n-old-version-code-changes-meaning/**'],
    include: ['n-*/angular/**/behavior.test.ts', '_probe/ng-*.test.ts'],
    globals: false,
  },
});

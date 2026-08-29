// The current-version half of angular's version boundary, compiled the same way
// the Angular 18 half is: by Angular's just-in-time compiler through plain
// esbuild, with no vite plugin.
//
// That is deliberate rather than convenient. The ahead-of-time plugin used for
// the rest of the angular catalog reaches into @angular/build private API that
// Angular 18 does not have, so the earlier side cannot use it - and compiling
// the two sides differently would put a difference in the reading that has
// nothing to do with the framework. JIT handles decorators but not input(),
// which is why none of the candidates use component inputs.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: {
    tsconfigRaw: {
      compilerOptions: {
        experimentalDecorators: true,
        useDefineForClassFields: false,
        target: 'es2022',
      },
    },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./_setup-angular.ts'],
    include: ['_probe/ng18-boundary.test.ts', 'n-old-version-code-changes-meaning/angular/behavior.test.ts'],
    globals: false,
  },
});

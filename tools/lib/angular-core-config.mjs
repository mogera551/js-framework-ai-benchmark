// The angular core runner's configuration, one text for every task that mounts a
// page (audit §332). tools/core-runner-files.mjs writes it into core/angular/ of
// both repositories, tools/build-shipped-tests.mjs makes each shipped runner's from
// that file, and check-tasks holds every core copy to this text.
//
// WHAT IT ANSWERS. The core suite compiles angular just in time. The compiler then
// reads a component from what its decorators and static fields say at run time, and
// two things the Angular CLI's build reads from the types are not there: that a field
// made by input(), output(), model(), viewChild() or contentChild() is an input, an
// output or a query, and what a constructor's parameters are. A component using
// either builds with ng build and failed the core set (NG0303, NG0202): three correct
// first submissions of 1.0 and one of 1.1's screen (audit §331). Angular ships the
// transform that writes both down, angularJitApplicationTransform, and its CLI runs
// it for a JIT test build; this config runs the same one.
//
// Templates and styles named by path are still read in at load (audit §259).

/** The file's text. LF; a copy checked out with CRLF is the same text. */
export const ANGULAR_CORE_CONFIG = String.raw`import { defineConfig } from 'vitest/config';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';
import { angularJitApplicationTransform } from '@angular/compiler-cli';

// EXTERNAL TEMPLATES AND STYLES ARE READ IN AT LOAD (audit §259), as the Angular
// CLI's build does: a template is read as text, a .css file as text, any other
// stylesheet as nothing; a file that is not there is left as it was.
const inlined = (code: string, file: string) => {
  if (!/templateUrl|styleUrls?/.test(code)) return code;
  const text = (rel: string) => { const p = resolve(dirname(file), rel); return existsSync(p) ? readFileSync(p, 'utf8') : null; };
  const style = (rel: string) => { const t = rel.endsWith('.css') ? text(rel) : ''; return t === null ? null : JSON.stringify(t); };
  return code
    .replace(/templateUrl\s*:\s*(['"${'`'}])([^'"${'`'}]+)\1/g, (whole, _q, rel) => {
      const t = text(rel);
      return t === null ? whole : 'template: ' + JSON.stringify(t);
    })
    .replace(/styleUrl\s*:\s*(['"${'`'}])([^'"${'`'}]+)\1/g, (whole, _q, rel) => {
      const s = style(rel);
      return s === null ? whole : 'styles: [' + s + ']';
    })
    .replace(/styleUrls\s*:\s*\[([^\]]*)\]/g, (whole, list) => {
      const ss = [...list.matchAll(/(['"${'`'}])([^'"${'`'}]+)\1/g)].map((m) => style(m[2]));
      return ss.some((s) => s === null) ? whole : 'styles: [' + ss.join(', ') + ']';
    });
};

// SIGNAL INPUTS, OUTPUTS, QUERIES AND CONSTRUCTOR INJECTION ARE WRITTEN DOWN FOR THE
// JIT COMPILER (audit §332) by Angular's own transform, over one TypeScript program of
// the project's files. A file with a syntax error is left to the runner to refuse.
const options: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  experimentalDecorators: true,
  useDefineForClassFields: false,
  sourceMap: true,
  skipLibCheck: true,
};
const slashed = (p: string) => p.split('\\').join('/');
const sources = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  if (e.isDirectory()) return e.name === 'node_modules' || e.name === 'dist' || e.name.startsWith('.') ? [] : sources(join(dir, e.name));
  return e.name.endsWith('.ts') && !e.name.endsWith('.config.ts') ? [slashed(join(dir, e.name))] : [];
});
let program: ts.Program | undefined;
const programWith = (file: string) => {
  if (program?.getSourceFile(file)) return program;
  const host = ts.createCompilerHost(options);
  const { readFile } = host;
  host.readFile = (name) => {
    const code = readFile(name);
    return code === undefined || name.includes('/node_modules/') || !name.endsWith('.ts') ? code : inlined(code, name);
  };
  program = ts.createProgram([...new Set([...sources(process.cwd()), file])], options, host);
  return program;
};
const angularJit = {
  name: 'aoi-angular-jit',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    const file = slashed(id.split('?')[0]);
    if (!file.endsWith('.ts') || file.includes('/node_modules/') || !code.includes('@angular/')) return null;
    const p = programWith(file);
    const source = p.getSourceFile(file);
    if (!source || p.getSyntacticDiagnostics(source).length) return null;
    const out = { code: '', map: null as string | null };
    p.emit(source, (name, text) => { if (name.endsWith('.map')) out.map = text; else out.code = text; }, undefined, false, { before: [angularJitApplicationTransform(p)] });
    return { code: out.code.replace(/\/\/# sourceMappingURL=.*\s*$/, ''), map: out.map };
  },
};

export default defineConfig({
  plugins: [angularJit],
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
    include: ['__core__/core.test.ts'],
    setupFiles: ['./__core__/setup.ts'],
    globals: false,
  },
});
`;

/** Whether a file is this text, whichever line ending it was checked out with. */
export const isAngularCoreConfig = (text) => text.split('\r\n').join('\n') === ANGULAR_CORE_CONFIG;

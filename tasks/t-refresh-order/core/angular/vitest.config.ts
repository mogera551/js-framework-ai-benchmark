import { defineConfig } from 'vitest/config';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// EXTERNAL TEMPLATES AND STYLES ARE READ IN AT LOAD (audit §259), as the Angular
// CLI's build does: templateUrl / styleUrl / styleUrls are Angular's default form —
// the scaffold's root component has both — and the core suite, compiling in JIT
// with no resource loader, failed every assertion on a component that used them
// ("Component is not resolved"). A template is read as text, a .css file as text,
// any other stylesheet as nothing; a file that is not there is left as it was.
const inlineResources = {
  name: 'aoi-inline-angular-resources',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    const file = id.split('?')[0];
    if (!file.endsWith('.ts') || file.includes('/node_modules/') || !/templateUrl|styleUrls?/.test(code)) return null;
    const dir = dirname(file);
    const text = (rel: string) => { const p = resolve(dir, rel); return existsSync(p) ? readFileSync(p, 'utf8') : null; };
    const style = (rel: string) => { const t = rel.endsWith('.css') ? text(rel) : ''; return t === null ? null : JSON.stringify(t); };
    let out = code.replace(/templateUrl\s*:\s*(['"`])([^'"`]+)\1/g, (whole, _q, rel) => {
      const t = text(rel);
      return t === null ? whole : `template: ${JSON.stringify(t)}`;
    });
    out = out.replace(/styleUrl\s*:\s*(['"`])([^'"`]+)\1/g, (whole, _q, rel) => {
      const s = style(rel);
      return s === null ? whole : `styles: [${s}]`;
    });
    out = out.replace(/styleUrls\s*:\s*\[([^\]]*)\]/g, (whole, list) => {
      const rels = [...list.matchAll(/(['"`])([^'"`]+)\1/g)].map((m) => m[2]);
      const ss = rels.map(style);
      return ss.some((s) => s === null) ? whole : `styles: [${ss.join(', ')}]`;
    });
    return out === code ? null : { code: out, map: null };
  },
};

export default defineConfig({
  plugins: [inlineResources],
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

// Ask the Angular vite plugin what it actually emits for a component file, so
// "SyntaxError: Invalid or unexpected token" stops being a guess.
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const file = process.argv[2];
const server = await createServer({
  configFile: 'vitest.angular.config.ts',
  server: { middlewareMode: true },
  logLevel: 'error',
});

try {
  const result = await server.transformRequest(file, { ssr: true });
  const code = result?.code ?? '(no code)';
  writeFileSync(process.argv[3], code);
  console.log('emitted ' + code.length + ' chars to ' + process.argv[3]);
  console.log('--- first 40 lines ---');
  console.log(code.split('\n').slice(0, 40).join('\n'));
} catch (e) {
  console.log('TRANSFORM THREW: ' + e.message);
  if (e.frame) console.log(e.frame);
} finally {
  await server.close();
}

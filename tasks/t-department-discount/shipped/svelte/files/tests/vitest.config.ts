import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
    plugins: [svelte({ compilerOptions: { dev: true } })],
    resolve: { conditions: ['browser'], alias: { $lib: fileURLToPath(new URL('../src/lib', import.meta.url)) } },
    test: {
        environment: 'happy-dom',
        include: ['tests/shipped-*.test.ts'],
        setupFiles: ['./__shipped__/setup.ts'],
        globals: false,
    },
});

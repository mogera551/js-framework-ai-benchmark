import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';
export default defineConfig({
    plugins: [solid({ dev: true })],
    resolve: { conditions: ['development', 'browser', 'solid'] },
    test: {
        environment: 'happy-dom',
        include: ['tests/shipped-*.test.ts'],
        setupFiles: ['./__shipped__/setup.ts'],
        globals: false,
    },
});

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'happy-dom',
        include: ['tests/shipped-*.test.ts'],
        setupFiles: ['./__shipped__/setup.ts'],
        globals: false,
    },
});

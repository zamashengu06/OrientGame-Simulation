import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'jsdom',
        setupFiles: ['vitest-canvas-mock'],
        server: { deps: { inline: ['vitest-canvas-mock']}},
        environmentOptions: { jsdom: { resources: 'usable'}},
    },
});
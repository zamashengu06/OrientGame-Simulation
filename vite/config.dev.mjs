import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    base: './',
    plugins: [
        react(),
    ],
    server: {
        port: 8080
    },

    test: {
        environment: 'jsdom',
        setupFiles: ['vitest-canvas-mock'],
        server: { deps: { inline: ['vitest-canvas-mock']}},
        environmentOptions: { jsdom: { resources: 'usable'}},
    },
});

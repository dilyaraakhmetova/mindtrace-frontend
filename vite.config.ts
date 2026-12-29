import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
    plugins: [react()],
    resolve: {
        alias: mode === 'profiling'
            ? [{ find: /^react-dom\/client$/, replacement: 'react-dom/profiling' }]
            : []
    },
    build: { manifest: true }
}));

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createCanvasHandler } from './server/canvas-api.mjs';

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  return {
    plugins: [react(), {
      name: 'canvas-response-api',
      configureServer(server) {
        server.middlewares.use('/api/canvas', createCanvasHandler({ env }));
      },
      configurePreviewServer(server) {
        server.middlewares.use('/api/canvas', createCanvasHandler({ env }));
      },
    }],
  };
});
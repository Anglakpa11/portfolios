import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { loadLocalEnv } from './server/env.js';
import { createContactHandler } from './server/contactHandler.js';

function devContactApiPlugin() {
  return {
    name: 'dev-contact-api',
    configureServer(server) {
      loadLocalEnv();
      const contactHandler = createContactHandler({ env: process.env });

      server.middlewares.use('/api/contact', (req, res) => {
        contactHandler(req, res);
      });

      server.middlewares.use('/api/health', (_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true }));
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devContactApiPlugin()],
});

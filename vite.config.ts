import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Runs api/tutor.js inside the dev server, the way Vercel runs it in production. The key never reaches the browser. */
const tutorApi = (env: Record<string, string>): Plugin => ({
  name: 'tutor-api',
  configureServer(server) {
    process.env.OPENAI_API_KEY ??= env.OPENAI_API_KEY;
    server.middlewares.use('/api/tutor', async (req, res) => {
      let body = '';
      for await (const chunk of req) body += chunk;
      const { default: handler } = await server.ssrLoadModule('/api/tutor.js');
      await handler(Object.assign(req, { body }), res);
    });
  },
});

export default defineConfig(({ mode }) => ({
  server: { port: 3000 },
  plugins: [react(), tutorApi(loadEnv(mode, '.', ''))],
}));

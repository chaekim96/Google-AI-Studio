import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { estimateLine, EMPTY } from './server/estimate';

// Serves POST /api/estimate during `npm run dev`, mirroring api/estimate.ts on Vercel.
// The key stays in this Node process; nothing defines it into the browser bundle.
function estimateApi(apiKey: string | undefined): Plugin {
  return {
    name: 'estimate-api',
    configureServer(server) {
      server.middlewares.use('/api/estimate', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; res.end(); return; }
        let body = '';
        req.on('data', chunk => { body += chunk; if (body.length > 10_000) req.destroy(); });
        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          let text: unknown;
          try {
            text = JSON.parse(body || '{}').text;
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Send JSON like {"text": "call mom"}' }));
            return;
          }
          try {
            res.end(JSON.stringify(await estimateLine(text, apiKey)));
          } catch (error) {
            console.error('Estimation error:', error);
            res.statusCode = 502;
            res.end(JSON.stringify(EMPTY));
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), estimateApi(env.GEMINI_API_KEY)],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

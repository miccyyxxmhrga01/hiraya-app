import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { generateDailyQuoteWithGemini } from './src/server/geminiQuote';

function hirayaAiDevMiddleware(apiKey: string, model: string): Plugin {
  return {
    name: 'hiraya-ai-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/generate-quote', async (req, res, next) => {
        if (req.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              configured: Boolean(apiKey),
              provider: 'gemini',
              model,
            })
          );
          return;
        }

        if (req.method !== 'POST') {
          next();
          return;
        }

        if (!apiKey) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              configured: false,
              error: 'GEMINI_API_KEY is not set in .env',
            })
          );
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          const body = rawBody ? (JSON.parse(rawBody) as {
            dateKey?: string;
            tier?: 'daily' | 'golden' | 'diamond';
            isGolden?: boolean;
            isDiamond?: boolean;
            categories?: Array<
              'motivation' | 'love' | 'healing' | 'work' | 'heartbreak' | 'peace' | 'poignant'
            >;
            vibeNote?: string;
            recentQuotes?: string[];
          }) : {};

          const dateKey = body.dateKey || new Date().toISOString().slice(0, 10);
          const quote = await generateDailyQuoteWithGemini(apiKey, model, {
            dateKey,
            tier: body.tier,
            isGolden: Boolean(body.isGolden),
            isDiamond: Boolean(body.isDiamond),
            categories: Array.isArray(body.categories) ? body.categories : [],
            vibeNote: typeof body.vibeNote === 'string' ? body.vibeNote : undefined,
            recentQuotes: Array.isArray(body.recentQuotes) ? body.recentQuotes : [],
          });

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ quote }));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Quote generation failed',
            })
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiKey = env.GEMINI_API_KEY || '';
  const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  return {
    plugins: [react(), tailwindcss(), hirayaAiDevMiddleware(apiKey, model)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-supabase': ['@supabase/supabase-js'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
    server: {
      host: true,
      port: 5173,
    },
  };
});

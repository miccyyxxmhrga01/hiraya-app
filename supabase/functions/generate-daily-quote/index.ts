// Supabase Edge Function alternative for daily bilingual quote generation.
// Deploy with: supabase functions deploy generate-daily-quote
// Set secret with: supabase secrets set GEMINI_API_KEY=your_key

import { generateDailyQuoteWithGemini } from '../../../src/server/geminiQuote.ts';

declare const Deno: {
  env: { get: (key: string) => string | undefined };
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY') || '';
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-3.5-flash-lite';

  if (req.method === 'GET') {
    return new Response(
      JSON.stringify({ configured: Boolean(apiKey), provider: 'gemini', model }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  if (!apiKey) {
    return new Response(
      JSON.stringify({ configured: false, error: 'GEMINI_API_KEY secret is not set' }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      dateKey?: string;
      isGolden?: boolean;
      recentQuotes?: string[];
    };
    const dateKey = body.dateKey || new Date().toISOString().slice(0, 10);
    const quote = await generateDailyQuoteWithGemini(apiKey, model, {
      dateKey,
      isGolden: Boolean(body.isGolden),
      recentQuotes: Array.isArray(body.recentQuotes) ? body.recentQuotes : [],
    });
    return new Response(JSON.stringify({ quote }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Quote generation failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

import { generateDailyQuoteWithGemini } from '../src/server/geminiQuote';

interface ApiRequest {
  method?: string;
  body?: {
    dateKey?: string;
    isGolden?: boolean;
    recentQuotes?: string[];
  };
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  if (req.method === 'GET') {
    res.status(200).json({
      configured: Boolean(apiKey),
      provider: 'gemini',
      model,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!apiKey) {
    res.status(503).json({
      configured: false,
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  try {
    const body = req.body || {};
    const dateKey = body.dateKey || new Date().toISOString().slice(0, 10);
    const quote = await generateDailyQuoteWithGemini(apiKey, model, {
      dateKey,
      isGolden: Boolean(body.isGolden),
      recentQuotes: Array.isArray(body.recentQuotes) ? body.recentQuotes : [],
    });
    res.status(200).json({ quote });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Quote generation failed',
    });
  }
}

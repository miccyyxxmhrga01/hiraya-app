import { Quote } from '../types';

export interface AiStatus {
  configured: boolean;
  provider: string;
  model: string;
  checked: boolean;
}

export async function checkAiStatus(): Promise<AiStatus> {
  try {
    const res = await fetch('/api/generate-quote', { method: 'GET' });
    if (!res.ok) {
      return { configured: false, provider: 'gemini', model: 'gemini-3.5-flash-lite', checked: true };
    }
    const data = (await res.json()) as {
      configured?: boolean;
      provider?: string;
      model?: string;
    };
    return {
      configured: Boolean(data.configured),
      provider: data.provider || 'gemini',
      model: data.model || 'gemini-3.5-flash-lite',
      checked: true,
    };
  } catch {
    return { configured: false, provider: 'gemini', model: 'gemini-3.5-flash-lite', checked: true };
  }
}

export async function requestDailyAiQuote(params: {
  dateKey: string;
  isGolden: boolean;
  recentQuotes: string[];
}): Promise<Quote | null> {
  try {
    const res = await fetch('/api/generate-quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { quote?: Quote };
    if (!data.quote || !data.quote.textEn || !data.quote.textTl) return null;
    return data.quote;
  } catch {
    return null;
  }
}

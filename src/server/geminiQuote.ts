import type { Quote } from '../types';

export interface GenerateQuoteInput {
  dateKey: string;
  isGolden: boolean;
  recentQuotes?: string[];
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

export async function generateDailyQuoteWithGemini(
  apiKey: string,
  model: string,
  input: GenerateQuoteInput
): Promise<Quote> {
  const recentBlock =
    input.recentQuotes && input.recentQuotes.length > 0
      ? `\nAvoid repeating ideas, metaphors, or phrasing similar to these recent notes:\n- ${input.recentQuotes
          .slice(0, 6)
          .join('\n- ')}`
      : '';

  const goldenTone = input.isGolden
    ? 'Today is a rare Golden Morning Note: make the imagery especially luminous, deeply comforting, and unforgettable.'
    : 'Keep the voice intimate, warm, grounded, and deeply encouraging—like a quiet morning gift.';

  const prompt = [
    `Construct ONE original, unforgettable morning life quote for ${input.dateKey} for the app Hiraya ("A little light, every morning").`,
    'Choose whichever emotional direction will lift the reader most today: reminding them why they started when they feel like giving up, gently lifting them out of sadness or heaviness, or helping them grow wiser and kinder as a person.',
    goldenTone,
    'Rules:',
    '- Return JSON with exactly two string fields: "textEn" and "textTl".',
    '- Length: 14 to 28 words in each language.',
    '- Write deeply human, heartfelt English in "textEn" and natural, soulful Filipino/Tagalog in "textTl" (idiomatic and poetic, never stiff literal translation).',
    '- Avoid hollow clichés, toxic positivity, corporate hustle slogans, emojis, hashtags, author names, or surrounding quotation marks.',
    recentBlock,
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.95,
        maxOutputTokens: 400,
      },
    }),
  });

  const payload = (await response.json()) as GeminiResponsePayload;
  if (!response.ok) {
    throw new Error(payload.error?.message || `Gemini API returned ${response.status}`);
  }

  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response.');
  }

  let parsed: { textEn?: unknown; textTl?: unknown };
  try {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/, '')
      .trim();
    parsed = JSON.parse(cleaned) as { textEn?: unknown; textTl?: unknown };
  } catch {
    throw new Error('Failed to parse Gemini JSON output.');
  }

  const textEn =
    typeof parsed.textEn === 'string' ? parsed.textEn.trim().replace(/^[“"]|[”"]$/g, '') : '';
  const textTl =
    typeof parsed.textTl === 'string' ? parsed.textTl.trim().replace(/^[“"]|[”"]$/g, '') : '';

  if (!textEn || !textTl) {
    throw new Error('Gemini output did not include both textEn and textTl.');
  }

  return {
    id: `ai-${input.dateKey}`,
    textEn,
    textTl,
    author: '',
    sourceType: 'ai',
    isGoldenEligible: true,
  };
}

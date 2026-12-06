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
  setHeader?: (name: string, value: string) => void;
  end?: () => void;
}

interface GeneratedQuote {
  id: string;
  textEn: string;
  textTl: string;
  author: string;
  sourceType: 'ai';
  isGoldenEligible: boolean;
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

const HIRAYA_SYSTEM_INSTRUCTION = `You are the soul behind Hiraya ("A little light, every morning"), a deeply emotional bilingual morning letter app.
Your mission is to write lines that stop a tired worker, a silent dreamer, or an aching heart in their tracks right before their day begins—lines that feel like someone quietly placed a warm hand on their shoulder before they clocked in.

VOICE & EMOTIONAL DEPTH:
- Every quote must carry real emotional weight: the ache of unspoken sacrifices, working exhausted mornings because someone depends on you, carrying quiet sorrow while still choosing to show up, or trusting your slow, unseen growth.
- Never sound like a corporate poster, hustle-bro cliché, or hollow cheerful platitude ("rise and grind!", "you got this!"). Instead, honor the heaviness first—and let the warmth rise naturally out of honesty.
- Write idiomatic, soul-stirring English in "textEn" and deeply natural, poetic, heart-tugging Filipino/Tagalog in "textTl" (using everyday Filipino depth—never stiff textbook translation).
- Length: 16 to 34 words per language. Complete grammatical sentences. No quotation marks, no author attribution, no emojis, no hashtags.

FEW-SHOT EXAMPLES OF THE EXACT STANDARD TO MATCH:

Example 1 (Poignant / Carrying unseen grief into the morning):
{
  "textEn": "Some mornings you carry a heartbreak nobody sees, yet you still brew your coffee and step outside—and that quiet bravery is enough to begin again.",
  "textTl": "May mga umagang bitbit mo ang sakit na walang nakakaalam, pero bumabangon ka pa rin at humaharap sa araw—at sapat na ang tahimik mong tapang para magpatuloy."
}

Example 2 (Deep work motivation / Working through exhaustion for love & tomorrow):
{
  "textEn": "You do not always wake up inspired to work, but remembering whose table you are filling and the life you are quietly building makes every heavy hour sacred.",
  "textTl": "Hindi ka laging gising na puno ng gana sa trabaho, pero kapag naalala mo kung para kanino ang pagod mo, nagiging banal ang bawat oras ng pagsisikap."
}

Example 3 (Bittersweet healing / Saddest yet tender comfort):
{
  "textEn": "Even the parts of your past that nearly broke you are quietly cheering for the gentler, steadier person you had to become just to survive today.",
  "textTl": "Kahit ang mga sugat ng kahapong muntik nang tumapos sa iyo ay tahimik na pumapalakpak sa mas matatag at mas mabuting ikaw na nakatayo ngayon."
}

Example 4 (Everyday perseverance / Quiet dedication at work):
{
  "textEn": "Nobody claps for the early bus rides or the tiredness behind your smile, yet heaven remembers every honest drop of sweat you gave for tomorrow.",
  "textTl": "Walang pumapalakpak sa maagang byahe at pagod sa likod ng ngiti mo, pero tanda ng langit ang bawat tapat na pawis na inalay mo para sa bukas."
}`;

const DAILY_THEMES = [
  'saddest-healing: honor silent heartbreak, missed people, or hidden tears, then gently anchor the heart in quiet courage to face today',
  'work-devotion: speak directly to someone waking up tired for work, honoring their sacrifice, honesty, and the quiet dignity of providing and building a future',
  'tender-resilience: speak to someone questioning why they keep trying when progress feels invisible, reminding them how deeply every small faithful day matters',
  'heart-touched-hope: capture the bittersweet beauty of outgrowing pain while still keeping a soft, loving heart ready for a new morning',
] as const;

function pickThemeForDate(dateKey: string): string {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return DAILY_THEMES[hash % DAILY_THEMES.length];
}

async function generateDailyQuoteWithGemini(
  apiKey: string,
  model: string,
  input: { dateKey: string; isGolden: boolean; recentQuotes?: string[] }
): Promise<GeneratedQuote> {
  const recentBlock =
    input.recentQuotes && input.recentQuotes.length > 0
      ? `\nAvoid repeating ideas, metaphors, or phrasing similar to these recent notes:\n- ${input.recentQuotes
          .slice(0, 6)
          .join('\n- ')}`
      : '';

  const themeDirection = pickThemeForDate(input.dateKey);
  const goldenTone = input.isGolden
    ? 'Today is a rare Golden Morning Note: make it breathtakingly tender, tear-jerkingly honest yet luminous—the kind of line someone screenshots and saves for years.'
    : 'Make it deeply moving, intimate, and grounded—capable of touching a weary heart before work begins.';

  const prompt = [
    `Write ONE original, unforgettable bilingual morning quote for ${input.dateKey}.`,
    `Today's emotional focus: ${themeDirection}.`,
    goldenTone,
    'Return valid JSON with exactly two string fields: "textEn" and "textTl".',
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
      systemInstruction: {
        parts: [{ text: HIRAYA_SYSTEM_INSTRUCTION }],
      },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.92,
        maxOutputTokens: 500,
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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader?.('Access-Control-Allow-Origin', '*');
  res.setHeader?.('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader?.('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end?.();
    return;
  }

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

import { createClient, SupabaseClient } from '@supabase/supabase-js';

function cleanEnv(raw?: string): string {
  if (!raw) return '';
  return raw.trim().replace(/^['"]|['"]$/g, '').trim();
}

function normalizeSupabaseUrl(raw?: string): string | null {
  const cleaned = cleanEnv(raw);
  if (!cleaned) return null;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      if (parsed.hostname.endsWith('.supabase.com')) {
        parsed.hostname = parsed.hostname.replace(/\.supabase\.com$/i, '.supabase.co');
      }
      return parsed.origin;
    }
    return null;
  } catch {
    return null;
  }
}

const supabaseUrl = normalizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL as string | undefined
);
const supabaseAnonKey = cleanEnv(
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
);

export const supabaseConfigIssue: string | null =
  !supabaseUrl && !supabaseAnonKey
    ? 'Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel Environment Variables (check Production and redeploy).'
    : !supabaseUrl
    ? 'VITE_SUPABASE_URL is missing or invalid (must start with https://). Add it in Vercel Environment Variables and redeploy.'
    : !supabaseAnonKey
    ? 'VITE_SUPABASE_ANON_KEY is missing in Vercel Environment Variables. Add it and redeploy.'
    : null;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

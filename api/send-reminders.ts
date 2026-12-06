import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';

interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

interface ProfilePushRow {
  id: string;
  timezone: string | null;
  unlock_time: string | null;
  unlock_hour: number | null;
  last_notified_date: string | null;
  push_subscription: webpush.PushSubscription | null;
}

function getLocalDateAndMinutes(now: Date, timeZone: string): { dateKey: string; minutes: number } {
  const safeTz = timeZone || 'Asia/Manila';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: safeTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);
    return {
      dateKey: `${map.year}-${map.month}-${map.day}`,
      minutes: hour * 60 + minute,
    };
  } catch {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);
    return {
      dateKey: `${map.year}-${map.month}-${map.day}`,
      minutes: hour * 60 + minute,
    };
  }
}

function parseMinutes(unlockTime: string | null, unlockHour: number | null): number {
  if (unlockTime && /^\d{1,2}:\d{2}$/.test(unlockTime.trim())) {
    const [h, m] = unlockTime.trim().split(':').map(Number);
    return h * 60 + m;
  }
  const h = typeof unlockHour === 'number' ? unlockHour : 6;
  return h * 60;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const cronSecret = process.env.CRON_SECRET || '';
  if (cronSecret) {
    const authHeader = String(req.headers?.authorization || '');
    const querySecret = String(req.query?.secret || '');
    if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const vapidPublic = (process.env.VITE_VAPID_PUBLIC_KEY || '').trim();
  const vapidPrivate = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const vapidSubject = (process.env.VAPID_SUBJECT || 'mailto:hiraya@example.com').trim();

  if (!supabaseUrl || !serviceRoleKey || !vapidPublic || !vapidPrivate) {
    res.status(503).json({
      error: 'Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or VAPID keys.',
    });
    return;
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, timezone, unlock_time, unlock_hour, last_notified_date, push_subscription')
    .not('push_subscription', 'is', null);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  const now = new Date();
  let sent = 0;
  let skipped = 0;
  let expiredCleaned = 0;

  for (const profile of (profiles || []) as ProfilePushRow[]) {
    if (!profile.push_subscription || !profile.push_subscription.endpoint) {
      skipped++;
      continue;
    }

    const { dateKey: userLocalDate, minutes: localMinutes } = getLocalDateAndMinutes(
      now,
      profile.timezone || 'Asia/Manila'
    );
    const unlockMinutes = parseMinutes(profile.unlock_time, profile.unlock_hour);

    if (profile.last_notified_date === userLocalDate || localMinutes < unlockMinutes) {
      skipped++;
      continue;
    }

    // Skip if user already broke today's seal
    const { data: existingUnlock } = await supabase
      .from('daily_unlocks')
      .select('id')
      .eq('user_id', profile.id)
      .eq('unlock_date', userLocalDate)
      .maybeSingle();

    if (existingUnlock) {
      await supabase
        .from('profiles')
        .update({ last_notified_date: userLocalDate })
        .eq('id', profile.id);
      skipped++;
      continue;
    }

    // Check if a Letter to Future Me also arrived today
    const { count: letterCount } = await supabase
      .from('future_letters')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .lte('unlock_date', userLocalDate)
      .is('opened_at', null);

    const body =
      letterCount && letterCount > 0
        ? "Today's Hiraya note is ready — and a letter from your past self has arrived."
        : 'Your sealed morning note is ready to open.';

    try {
      await webpush.sendNotification(
        profile.push_subscription,
        JSON.stringify({
          title: 'Hiraya',
          body,
          url: '/',
        })
      );
      await supabase
        .from('profiles')
        .update({ last_notified_date: userLocalDate })
        .eq('id', profile.id);
      sent++;
    } catch (err: unknown) {
      const statusCode =
        typeof err === 'object' && err !== null && 'statusCode' in err
          ? Number((err as { statusCode?: number }).statusCode)
          : 0;
      if (statusCode === 404 || statusCode === 410) {
        await supabase
          .from('profiles')
          .update({ push_subscription: null })
          .eq('id', profile.id);
        expiredCleaned++;
      } else {
        skipped++;
      }
    }
  }

  res.status(200).json({
    checked: (profiles || []).length,
    sent,
    skipped,
    expiredCleaned,
  });
}

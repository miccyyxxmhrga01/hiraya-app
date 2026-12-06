import webpush from 'web-push';

interface ApiRequest {
  method?: string;
  body?: {
    subscription?: webpush.PushSubscription;
  };
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const publicKey = process.env.VITE_VAPID_PUBLIC_KEY || '';
  const privateKey = process.env.VAPID_PRIVATE_KEY || '';
  const subject = process.env.VAPID_SUBJECT || 'mailto:hiraya@example.com';

  if (!publicKey || !privateKey) {
    res.status(503).json({ error: 'VAPID keys are not configured on the server.' });
    return;
  }

  const subscription = req.body?.subscription;
  if (!subscription || !subscription.endpoint) {
    res.status(400).json({ error: 'Missing push subscription.' });
    return;
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: 'Hiraya',
        body: 'Morning reminders are connected! Your daily note will greet you here.',
        url: '/',
      })
    );
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to send test push',
    });
  }
}

export type WebPushSubscribeStatus =
  | 'subscribed'
  | 'permission_only'
  | 'denied'
  | 'unsupported'
  | 'ios_needs_install';

export interface WebPushSubscribeResult {
  status: WebPushSubscribeStatus;
  subscription?: PushSubscriptionJSON;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isIosSafariNotInstalled(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isIos) return false;

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return !isStandalone;
}

export async function subscribeToWebPush(): Promise<WebPushSubscribeResult> {
  if (typeof window === 'undefined') return { status: 'unsupported' };
  if (isIosSafariNotInstalled()) {
    return { status: 'ios_needs_install' };
  }
  if (!('Notification' in window)) {
    return { status: 'unsupported' };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { status: 'denied' };
  }

  const vapidPublicKey = (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined)?.trim();
  if (!vapidPublicKey || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    return { status: 'permission_only' };
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
    }
    return {
      status: 'subscribed',
      subscription: subscription.toJSON(),
    };
  } catch {
    return { status: 'permission_only' };
  }
}

export async function sendServerTestPush(subscription: PushSubscriptionJSON): Promise<boolean> {
  try {
    const res = await fetch('/api/test-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

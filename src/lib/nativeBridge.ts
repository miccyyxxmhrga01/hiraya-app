import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';

const DAILY_REMINDER_ID = 7001;
const TEST_REMINDER_ID = 7002;

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function isAndroidWebBrowser(): boolean {
  if (typeof navigator === 'undefined' || Capacitor.isNativePlatform()) return false;
  return /Android/i.test(navigator.userAgent || '');
}

export async function syncStatusBarForSky(isNight: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: isNight ? '#081228' : '#8fc9fa' });
    await StatusBar.setStyle({ style: isNight ? Style.Dark : Style.Light });
  } catch {
    // Ignore status bar styling errors on older Android skins
  }
}

export async function scheduleNativeMorningReminder(
  unlockTime: string
): Promise<'scheduled' | 'denied' | 'unsupported'> {
  if (!Capacitor.isNativePlatform()) return 'unsupported';
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      perm = await LocalNotifications.requestPermissions();
    }
    if (perm.display !== 'granted') {
      return 'denied';
    }

    const [hourRaw, minuteRaw] = unlockTime.split(':');
    const hour = Math.max(0, Math.min(23, Number(hourRaw) || 6));
    const minute = Math.max(0, Math.min(59, Number(minuteRaw) || 0));

    await LocalNotifications.cancel({ notifications: [{ id: DAILY_REMINDER_ID }] });
    await LocalNotifications.schedule({
      notifications: [
        {
          id: DAILY_REMINDER_ID,
          title: 'Hiraya',
          body: 'Your morning note is sealed and waiting for you.',
          schedule: {
            on: { hour, minute },
            repeats: true,
            allowWhileIdle: true,
          },
          smallIcon: 'ic_stat_hiraya',
          iconColor: '#1758b0',
        },
      ],
    });
    return 'scheduled';
  } catch {
    return 'unsupported';
  }
}

export async function sendNativeTestNotification(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return false;

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_REMINDER_ID,
          title: 'Hiraya',
          body: 'Morning reminders are active on this device!',
          schedule: {
            at: new Date(Date.now() + 2000),
            allowWhileIdle: true,
          },
          smallIcon: 'ic_stat_hiraya',
          iconColor: '#1758b0',
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function sharePngNatively(
  dataUrl: string,
  filename: string,
  shareText: string
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
    const saved = await Filesystem.writeFile({
      path: filename,
      data: base64Data,
      directory: Directory.Cache,
    });
    await Share.share({
      title: 'Hiraya',
      text: shareText,
      files: [saved.uri],
      dialogTitle: 'Share or Save Hiraya Card',
    });
    return true;
  } catch {
    return false;
  }
}

export async function openExternalOAuthUrl(url: string): Promise<void> {
  await Browser.open({ url });
}

export async function closeExternalBrowser(): Promise<void> {
  try {
    await Browser.close();
  } catch {
    // Custom tab may already be closed
  }
}

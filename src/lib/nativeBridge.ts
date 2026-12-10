import { Capacitor, registerPlugin } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';

const DAILY_REMINDER_ID = 7001;
const TEST_REMINDER_ID = 7002;

export type SocialAppId = 'instagram' | 'tiktok' | 'facebook';

export interface InstalledSocialApps {
  instagram: boolean;
  tiktok: boolean;
  facebook: boolean;
}

interface SocialSharePluginInterface {
  getInstalledSocialApps(): Promise<InstalledSocialApps>;
  shareImageToApp(options: {
    app: SocialAppId;
    filePath: string;
    text?: string;
  }): Promise<void>;
}

const SocialShare = registerPlugin<SocialSharePluginInterface>('SocialShare');

export interface HirayaWidgetPayload {
  state: 'sealed' | 'waiting' | 'opened';
  quote: string;
  subtitle: string;
  badge: string;
  theme: 'day' | 'night' | 'gold' | 'diamond';
}

interface HirayaWidgetPluginInterface {
  updateWidget(payload: HirayaWidgetPayload): Promise<void>;
  requestPinWidget(): Promise<{ supported: boolean }>;
}

const HirayaWidget = registerPlugin<HirayaWidgetPluginInterface>('HirayaWidget');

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

export async function detectInstalledSocialApps(): Promise<InstalledSocialApps> {
  if (!Capacitor.isNativePlatform()) {
    // Allow explicit URL preview flag for visual inspection; regular web browsers cannot query installed apps
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('previewSocial') === '1'
    ) {
      return { instagram: true, tiktok: true, facebook: true };
    }
    return { instagram: false, tiktok: false, facebook: false };
  }
  try {
    return await SocialShare.getInstalledSocialApps();
  } catch {
    return { instagram: false, tiktok: false, facebook: false };
  }
}

export async function sharePngToSocialApp(
  app: SocialAppId,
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
    await SocialShare.shareImageToApp({
      app,
      filePath: saved.uri,
      text: shareText,
    });
    return true;
  } catch {
    return sharePngNatively(dataUrl, filename, shareText);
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

export async function syncAndroidWidget(payload: HirayaWidgetPayload): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await HirayaWidget.updateWidget(payload);
  } catch {
    // Ignore when running outside native widget host
  }
}

export async function requestPinAndroidWidget(): Promise<'requested' | 'unsupported'> {
  if (!Capacitor.isNativePlatform()) return 'unsupported';
  try {
    const res = await HirayaWidget.requestPinWidget();
    return res?.supported ? 'requested' : 'unsupported';
  } catch {
    return 'unsupported';
  }
}

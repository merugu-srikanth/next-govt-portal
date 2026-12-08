'use client';

import { SITE_CONFIG } from '@/lib/site-config';

interface PushConfig {
  enabled: boolean;
  apiKey?: string;
  vapidKey?: string;
  projectId?: string;
  authDomain?: string;
  messagingSenderId?: string;
  appId?: string;
}

export function pushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  );
}

/**
 * Asks the browser for notification permission and returns this browser's Firebase push token.
 * Throws a message the candidate can understand when it is not possible.
 */
export async function getPushToken(): Promise<string> {
  if (!pushSupported()) {
    throw new Error('This browser does not support notifications. Please use Chrome, Edge or Firefox.');
  }
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notifications are blocked. Please allow notifications for this site in your browser settings.');
  }

  const res = await fetch(`${SITE_CONFIG.apiUrl}/public/push-config`);
  const cfg = ((await res.json().catch(() => ({}))) as { data?: PushConfig }).data;
  if (!cfg?.enabled) throw new Error('Push notifications are not available right now. Please try again later.');

  const [{ initializeApp, getApps }, { getMessaging, getToken }] = await Promise.all([
    import('firebase/app'),
    import('firebase/messaging')
  ]);
  const app =
    getApps()[0] ||
    initializeApp({
      apiKey: cfg.apiKey,
      authDomain: cfg.authDomain,
      projectId: cfg.projectId,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId
    });
  const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  await navigator.serviceWorker.ready;
  const token = await getToken(getMessaging(app), {
    ...(cfg.vapidKey ? { vapidKey: cfg.vapidKey } : {}),
    serviceWorkerRegistration: registration
  });
  if (!token) throw new Error('Could not turn on notifications. Please try again.');
  return token;
}

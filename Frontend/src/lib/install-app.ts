'use client';

import { useSyncExternalStore } from 'react';

/** Chrome, Edge and Samsung Internet hand over their install dialog in this event. */
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
declare global {
  interface Window {
    gcaInstall?: InstallPrompt | null;
  }
}

const CHANGE = 'gca:install';

/** Runs before the page's own scripts: the browser may offer the dialog earlier than React starts. */
export const INSTALL_SCRIPT = `addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.gcaInstall=e;dispatchEvent(new Event('${CHANGE}'))});addEventListener('appinstalled',function(){window.gcaInstall=null;dispatchEvent(new Event('${CHANGE}'))})`;

/** 'prompt' = the browser can install now, 'ios' = Safari needs Share → Add to Home Screen, null = installed or not possible. */
export type InstallMode = 'prompt' | 'ios' | null;

function mode(): InstallMode {
  if (window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) return null;
  if (window.gcaInstall) return 'prompt';
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPT\/|GSA/.test(ua) ? 'ios' : null;
}

const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGE, cb);
  return () => window.removeEventListener(CHANGE, cb);
};

export const useInstallMode = () => useSyncExternalStore(subscribe, mode, () => null);

/** Opens the browser's own install dialog. The browser allows each offer to be used once. */
export async function installApp(): Promise<boolean> {
  const offer = window.gcaInstall;
  if (!offer) return false;
  window.gcaInstall = null;
  await offer.prompt();
  const { outcome } = await offer.userChoice;
  window.dispatchEvent(new Event(CHANGE));
  return outcome === 'accepted';
}

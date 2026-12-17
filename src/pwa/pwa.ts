/**
 * Installable app (PWA) + Web Push helpers for the browser.
 *
 * - The service worker is registered only in production builds (Vite dev + a caching worker
 *   would serve stale modules).
 * - `beforeinstallprompt` fires early, often before React mounts, so it is captured at module
 *   load via initPwa() (called from main.tsx) and kept in a tiny store.
 */

export type PushSupport = 'supported' | 'ios-needs-install' | 'unsupported';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Listener = () => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installed = false;
let initialized = false;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* ignore */
    }
  });
}

export function subscribePwa(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/* ── Environment ─────────────────────────────────────────────────────────── */

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
    if (window.matchMedia?.('(display-mode: minimal-ui)').matches) return true;
  } catch {
    /* ignore */
  }
  return Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  // iPadOS 13+ reports itself as a Mac with touch.
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
}

/** Safari is the only iOS browser that can reliably add a web app to the Home Screen. */
export function isIosSafari(): boolean {
  if (!isIos()) return false;
  const ua = navigator.userAgent || '';
  return /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|GSA|Instagram|FBAN|FBAV|Telegram/i.test(ua);
}

export function canPromptInstall(): boolean {
  return Boolean(deferredPrompt) && !installed && !isStandalone();
}

export function isInstalled(): boolean {
  return installed || isStandalone();
}

/** Shows the browser's own install dialog. Resolves true when the user accepted. */
export async function promptInstall(): Promise<boolean> {
  const evt = deferredPrompt;
  if (!evt) return false;
  deferredPrompt = null; // a prompt can be used only once
  emit();
  try {
    await evt.prompt();
    const choice = await evt.userChoice;
    if (choice?.outcome === 'accepted') {
      installed = true;
      emit();
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

/* ── Service worker ─────────────────────────────────────────────────────── */

type NavigateHandler = (url: string) => void;
let navigateHandler: NavigateHandler | null = null;
let resubscribeHandler: (() => void) | null = null;

/** The app's router; used when a notification is tapped while the app is already open. */
export function setPwaNavigateHandler(fn: NavigateHandler | null) {
  navigateHandler = fn;
}
export function setPwaResubscribeHandler(fn: (() => void) | null) {
  resubscribeHandler = fn;
}

function onWorkerMessage(event: MessageEvent) {
  const data = event.data as { type?: string; url?: string } | null;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'tashrifim:navigate' && typeof data.url === 'string' && data.url.startsWith('/')) {
    if (navigateHandler) navigateHandler(data.url);
    else window.location.assign(data.url);
  } else if (data.type === 'tashrifim:push-resubscribe') {
    resubscribeHandler?.();
  }
}

export function initPwa() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // we show our own, nicer banner
    deferredPrompt = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    emit();
  });

  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', onWorkerMessage);

  if (!import.meta.env.PROD) return;
  const register = () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
      console.warn('[pwa] service worker registration failed:', err?.message || err);
    });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

/* ── Push notifications ─────────────────────────────────────────────────── */

export function getPushSupport(): PushSupport {
  if (typeof window === 'undefined') return 'unsupported';
  const hasApis = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  // iOS/iPadOS 16.4+ allows push only for apps added to the Home Screen.
  if (isIos() && !isStandalone()) return 'ios-needs-install';
  return hasApis ? 'supported' : 'unsupported';
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/** Remembers on this device whether the customer turned notifications on or off. */
const PUSH_PREF_KEY = 'tashrifim:push';
function setPushPref(value: 'on' | 'off') {
  try {
    localStorage.setItem(PUSH_PREF_KEY, value);
  } catch {
    /* private mode */
  }
}
function getPushPref(): 'on' | 'off' | null {
  try {
    const v = localStorage.getItem(PUSH_PREF_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch {
    return null;
  }
}

let configPromise: Promise<{ enabled: boolean; publicKey: string }> | null = null;

export function getPushConfig(): Promise<{ enabled: boolean; publicKey: string }> {
  if (!configPromise) {
    configPromise = fetch('/api/push/config', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => ({ enabled: Boolean(d?.enabled && d?.publicKey), publicKey: String(d?.publicKey || '') }))
      .catch(() => {
        configPromise = null; // retry next time
        return { enabled: false, publicKey: '' };
      });
  }
  return configPromise;
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(normalized);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration('/');
    if (existing) return existing;
    if (!import.meta.env.PROD) return null;
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}

export async function getCurrentSubscription(): Promise<PushSubscription | null> {
  const reg = await getRegistration();
  if (!reg?.pushManager) return null;
  try {
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export type EnablePushResult =
  | { ok: true }
  | { ok: false; reason: 'unsupported' | 'ios-needs-install' | 'denied' | 'dismissed' | 'not-configured' | 'auth' | 'failed' };

async function postPush(op: string, body: unknown, authHeaders: Record<string, string>): Promise<Response> {
  return fetch(`/api/push/${op}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
    body: JSON.stringify(body),
  });
}

/**
 * Asks permission (must run from a tap), subscribes this device and stores it on the server.
 * `getAuthHeaders` returns the signed-in user's Bearer header.
 */
export async function enablePush(
  lang: string,
  getAuthHeaders: () => Promise<Record<string, string>>
): Promise<EnablePushResult> {
  const support = getPushSupport();
  if (support !== 'supported') return { ok: false, reason: support };

  // Ask first, while the tap still counts as a user gesture (Safari requires this).
  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch {
      permission = Notification.permission;
    }
  }
  if (permission === 'denied') return { ok: false, reason: 'denied' };
  if (permission !== 'granted') return { ok: false, reason: 'dismissed' };

  const config = await getPushConfig();
  if (!config.enabled) return { ok: false, reason: 'not-configured' };

  const reg = await getRegistration();
  if (!reg?.pushManager) return { ok: false, reason: 'unsupported' };
  // Make sure the worker is active before subscribing.
  try {
    await navigator.serviceWorker.ready;
  } catch {
    /* ignore */
  }

  let sub: PushSubscription | null = null;
  try {
    sub = await reg.pushManager.getSubscription();
    // A subscription made with another server key cannot receive our messages.
    const current = sub?.options?.applicationServerKey;
    if (sub && current) {
      const want = urlBase64ToUint8Array(config.publicKey);
      const have = new Uint8Array(current);
      const same = have.length === want.length && have.every((b, i) => b === want[i]);
      if (!same) {
        await sub.unsubscribe().catch(() => undefined);
        sub = null;
      }
    }
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.publicKey),
      });
    }
  } catch {
    return { ok: false, reason: Notification.permission === 'denied' ? 'denied' : 'failed' };
  }

  const auth = await getAuthHeaders();
  if (!auth.Authorization) return { ok: false, reason: 'auth' };
  try {
    const res = await postPush('subscribe', { subscription: sub.toJSON(), lang }, auth);
    if (res.status === 401) return { ok: false, reason: 'auth' };
    if (res.status === 503) return { ok: false, reason: 'not-configured' };
    if (!res.ok) return { ok: false, reason: 'failed' };
  } catch {
    return { ok: false, reason: 'failed' };
  }
  setPushPref('on');
  return { ok: true };
}

export async function disablePush(getAuthHeaders: () => Promise<Record<string, string>>): Promise<void> {
  setPushPref('off');
  const sub = await getCurrentSubscription();
  if (!sub) return;
  try {
    const auth = await getAuthHeaders();
    if (auth.Authorization) await postPush('unsubscribe', { endpoint: sub.endpoint }, auth);
  } catch {
    /* the server forgets dead subscriptions on its own */
  }
  await sub.unsubscribe().catch(() => undefined);
}

export async function sendTestPush(getAuthHeaders: () => Promise<Record<string, string>>): Promise<number> {
  const auth = await getAuthHeaders();
  if (!auth.Authorization) return 0;
  try {
    const res = await postPush('test', {}, auth);
    const data = await res.json().catch(() => null);
    return Number(data?.delivered || 0);
  } catch {
    return 0;
  }
}

/**
 * Re-sends this device's existing subscription (keeps language and device list current, and
 * recovers after the browser rotates a subscription). Silent; does nothing without permission.
 */
export async function resyncPush(lang: string, getAuthHeaders: () => Promise<Record<string, string>>): Promise<void> {
  if (getPushSupport() !== 'supported' || getNotificationPermission() !== 'granted') return;
  if (getPushPref() === 'off') return;
  const config = await getPushConfig();
  if (!config.enabled) return;
  const reg = await getRegistration();
  if (!reg?.pushManager) return;
  let sub = await reg.pushManager.getSubscription().catch(() => null);
  if (!sub) {
    // The customer turned it on here, but the browser dropped the subscription: quietly renew it.
    if (getPushPref() !== 'on') return;
    sub = await reg.pushManager
      .subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(config.publicKey) })
      .catch(() => null);
    if (!sub) return;
  }
  const auth = await getAuthHeaders();
  if (!auth.Authorization) return;
  await postPush('subscribe', { subscription: sub.toJSON(), lang }, auth).catch(() => undefined);
}

/** Guest side: tell the server a reply was saved so the host gets a notification. Fire-and-forget. */
export function notifyRsvpSaved(guestId: string) {
  try {
    void fetch('/api/push/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestId }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* ignore */
  }
}

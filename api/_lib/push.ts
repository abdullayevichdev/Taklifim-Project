import crypto from 'node:crypto';
import webpush from 'web-push';
import { cleanEnvString } from './env.js';
import { getRtdb, hasFirebaseAdmin } from './firebaseAdmin.js';

/**
 * Web Push (VAPID) for the installable app.
 *
 * Subscriptions live in RTDB under pushSubscriptions/{uid}/{sha256(endpoint)} and are written only
 * by this server (the database rules deny clients). Every send is best-effort: a failure is logged
 * and never breaks the request that triggered it.
 *
 * Env: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (generate once with `npx web-push generate-vapid-keys`),
 * optional VAPID_SUBJECT (mailto: or https: URL, defaults to the site URL).
 */

export type PushLang = 'uz' | 'ru' | 'en';

export interface PushPayload {
  title: string;
  body: string;
  /** Same-origin path opened when the notification is tapped. */
  url: string;
  /** Notifications with the same tag replace each other instead of stacking. */
  tag?: string;
}

export interface StoredSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  lang: PushLang;
  createdAt: string;
  updatedAt: string;
  userAgent?: string;
}

const MAX_SUBSCRIPTIONS_PER_USER = 8;
const SEND_TIMEOUT_MS = 6000;
const B64URL = /^[A-Za-z0-9_-]+={0,2}$/;

let vapidConfigured: boolean | null = null;

export function getVapidPublicKey(): string {
  return cleanEnvString(process.env.VAPID_PUBLIC_KEY);
}

export function isPushConfigured(): boolean {
  if (vapidConfigured !== null) return vapidConfigured;
  const publicKey = getVapidPublicKey();
  const privateKey = cleanEnvString(process.env.VAPID_PRIVATE_KEY);
  if (!publicKey || !privateKey || !hasFirebaseAdmin()) {
    vapidConfigured = false;
    return false;
  }
  const rawSubject = cleanEnvString(process.env.VAPID_SUBJECT) || 'https://tashrifim.uz';
  const subject = /^(mailto:|https:\/\/)/i.test(rawSubject) ? rawSubject : 'https://tashrifim.uz';
  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidConfigured = true;
  } catch (err) {
    console.error('[push] Invalid VAPID keys:', (err as Error)?.message || err);
    vapidConfigured = false;
  }
  return vapidConfigured;
}

export function normalizeLang(raw: unknown): PushLang {
  return raw === 'ru' || raw === 'en' ? raw : 'uz';
}

export function subscriptionKey(endpoint: string): string {
  return crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 40);
}

/** Validates a PushSubscription JSON coming from the browser. Returns null when malformed. */
export function parseSubscription(raw: unknown): { endpoint: string; keys: { p256dh: string; auth: string } } | null {
  if (!raw || typeof raw !== 'object') return null;
  const sub = raw as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  const endpoint = typeof sub.endpoint === 'string' ? sub.endpoint.trim() : '';
  const p256dh = typeof sub.keys?.p256dh === 'string' ? sub.keys.p256dh.trim() : '';
  const auth = typeof sub.keys?.auth === 'string' ? sub.keys.auth.trim() : '';
  if (!endpoint || endpoint.length > 1024 || !p256dh || !auth) return null;
  if (p256dh.length > 256 || auth.length > 64 || !B64URL.test(p256dh) || !B64URL.test(auth)) return null;
  // P-256 uncompressed public key (65 bytes, 0x04 prefix) and a 16-byte auth secret — what web-push requires.
  const p256dhBytes = Buffer.from(p256dh, 'base64url');
  if (p256dhBytes.length !== 65 || p256dhBytes[0] !== 0x04) return null;
  if (Buffer.from(auth, 'base64url').length !== 16) return null;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  // Only real browser push services; blocks using this server to POST to arbitrary hosts.
  const host = url.hostname.toLowerCase();
  const allowed =
    host === 'fcm.googleapis.com' ||
    host === 'android.googleapis.com' ||
    host.endsWith('.push.services.mozilla.com') ||
    host === 'web.push.apple.com' ||
    host.endsWith('.push.apple.com') ||
    host.endsWith('.notify.windows.com') ||
    host.endsWith('.push.microsoft.com');
  if (!allowed) return null;
  return { endpoint, keys: { p256dh, auth } };
}

export async function saveSubscription(params: {
  uid: string;
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  lang: PushLang;
  userAgent?: string;
}): Promise<void> {
  const db = getRtdb();
  const userRef = db.ref(`pushSubscriptions/${params.uid}`);
  const key = subscriptionKey(params.subscription.endpoint);
  const nowIso = new Date().toISOString();
  const existing = (await userRef.child(key).once('value')).val() as StoredSubscription | null;

  const record: StoredSubscription = {
    endpoint: params.subscription.endpoint,
    keys: params.subscription.keys,
    lang: params.lang,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
    ...(params.userAgent ? { userAgent: params.userAgent.slice(0, 200) } : {}),
  };
  await userRef.child(key).set(record);

  // Keep the newest few devices only.
  const all = ((await userRef.once('value')).val() || {}) as Record<string, StoredSubscription>;
  const entries = Object.entries(all);
  if (entries.length > MAX_SUBSCRIPTIONS_PER_USER) {
    entries.sort((a, b) => String(a[1]?.updatedAt || '').localeCompare(String(b[1]?.updatedAt || '')));
    const stale = entries.slice(0, entries.length - MAX_SUBSCRIPTIONS_PER_USER);
    await Promise.all(stale.map(([k]) => userRef.child(k).remove()));
  }
}

export async function removeSubscription(uid: string, endpoint: string): Promise<void> {
  if (!endpoint) return;
  await getRtdb().ref(`pushSubscriptions/${uid}/${subscriptionKey(endpoint)}`).remove();
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('PUSH_TIMEOUT')), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

/**
 * Sends a notification to every device of a user. The message is built per device so each one
 * gets its own language. Returns how many devices accepted it. Never throws.
 */
export async function sendPushToUser(
  uid: string | undefined | null,
  build: (lang: PushLang) => PushPayload
): Promise<number> {
  if (!uid || uid === 'anonymous' || !isPushConfigured()) return 0;
  try {
    const userRef = getRtdb().ref(`pushSubscriptions/${uid}`);
    const all = ((await withTimeout(userRef.once('value'), SEND_TIMEOUT_MS)).val() || {}) as Record<
      string,
      StoredSubscription
    >;
    const entries = Object.entries(all).filter(([, s]) => s?.endpoint && s?.keys?.p256dh && s?.keys?.auth);
    if (!entries.length) return 0;

    const results = await Promise.allSettled(
      entries.map(async ([key, sub]) => {
        const payload = build(normalizeLang(sub.lang));
        try {
          await withTimeout(
            webpush.sendNotification(
              { endpoint: sub.endpoint, keys: sub.keys },
              JSON.stringify({ ...payload, lang: normalizeLang(sub.lang) }),
              { TTL: 60 * 60 * 24, urgency: 'high', timeout: SEND_TIMEOUT_MS }
            ),
            SEND_TIMEOUT_MS + 500
          );
          return true;
        } catch (err) {
          const status = (err as { statusCode?: number })?.statusCode;
          // 404/410: the browser dropped this subscription — forget it.
          if (status === 404 || status === 410) {
            await userRef.child(key).remove().catch(() => undefined);
          } else {
            console.warn('[push] send failed:', status || (err as Error)?.message || err);
          }
          return false;
        }
      })
    );
    return results.filter((r) => r.status === 'fulfilled' && r.value === true).length;
  } catch (err) {
    console.warn('[push] sendPushToUser error:', (err as Error)?.message || err);
    return 0;
  }
}

/* ── Message texts ─────────────────────────────────────────────────────── */

export function orderDecisionMessage(
  decision: 'paid' | 'rejected',
  lang: PushLang,
  extra: { orderId: string; reason?: string | null }
): PushPayload {
  const reason = (extra.reason || '').trim().slice(0, 160);
  const texts = {
    uz: {
      paidTitle: 'To‘lov tasdiqlandi 🎉',
      paidBody: 'Taklifnomangiz faollashtirildi. Endi havolani mehmonlarga yuborishingiz mumkin.',
      rejTitle: 'To‘lov tasdiqlanmadi',
      rejBody: reason || 'Iltimos, to‘g‘ri chekni qayta yuklang.',
    },
    ru: {
      paidTitle: 'Оплата подтверждена 🎉',
      paidBody: 'Ваше приглашение активировано. Теперь можно отправить ссылку гостям.',
      rejTitle: 'Оплата не подтверждена',
      rejBody: reason || 'Пожалуйста, загрузите правильный чек ещё раз.',
    },
    en: {
      paidTitle: 'Payment confirmed 🎉',
      paidBody: 'Your invitation is now live. You can send the link to your guests.',
      rejTitle: 'Payment not confirmed',
      rejBody: reason || 'Please upload the correct receipt again.',
    },
  }[lang];
  return decision === 'paid'
    ? { title: texts.paidTitle, body: texts.paidBody, url: '/dashboard/invitations', tag: `order-${extra.orderId}` }
    : { title: texts.rejTitle, body: texts.rejBody, url: '/dashboard/orders', tag: `order-${extra.orderId}` };
}

export function rsvpMessage(
  lang: PushLang,
  guest: { fullName: string; attending: boolean; guestCount: number; message?: string }
): PushPayload {
  const name = String(guest.fullName || '').trim().slice(0, 60) || { uz: 'Mehmon', ru: 'Гость', en: 'A guest' }[lang];
  const count = Math.max(0, Math.min(20, Number(guest.guestCount) || 0));
  const note = String(guest.message || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const texts = {
    uz: {
      title: 'Yangi javob keldi 💌',
      yes: `${name} keladi${count > 1 ? ` (${count} kishi)` : ''}.`,
      no: `${name} kela olmasligini bildirdi.`,
    },
    ru: {
      title: 'Новый ответ гостя 💌',
      yes: `${name} придёт${count > 1 ? ` (${count} чел.)` : ''}.`,
      no: `${name} не сможет прийти.`,
    },
    en: {
      title: 'New RSVP 💌',
      yes: `${name} is coming${count > 1 ? ` (${count} guests)` : ''}.`,
      no: `${name} can’t make it.`,
    },
  }[lang];
  const body = `${guest.attending ? texts.yes : texts.no}${note ? ` «${note}»` : ''}`;
  return { title: texts.title, body, url: '/dashboard/guests' };
}

export function testMessage(lang: PushLang): PushPayload {
  return {
    uz: { title: 'Xabarnomalar yoqildi ✅', body: 'Mehmonlar javob berganda va to‘lov tasdiqlanganda shu yerda xabar olasiz.', url: '/dashboard', tag: 'test' },
    ru: { title: 'Уведомления включены ✅', body: 'Вы получите уведомление, когда гости ответят и когда оплата будет подтверждена.', url: '/dashboard', tag: 'test' },
    en: { title: 'Notifications are on ✅', body: 'You will be notified here when guests reply and when your payment is confirmed.', url: '/dashboard', tag: 'test' },
  }[lang];
}

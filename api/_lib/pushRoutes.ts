import type { VercelRequest, VercelResponse } from './http.js';
import { getClientIp } from './adminAuth.js';
import { getRtdb, hasFirebaseAdmin, verifyBearerToken } from './firebaseAdmin.js';
import { checkExternalRateLimit } from './rateLimit.js';
import {
  getVapidPublicKey,
  isPushConfigured,
  normalizeLang,
  parseSubscription,
  removeSubscription,
  rsvpMessage,
  saveSubscription,
  sendPushToUser,
  testMessage,
} from './push.js';

const GUEST_ID = /^g-([0-9]{10,16})(?:-[0-9]{1,6})?$/;
/** A guest reply only triggers a notification while it is fresh. */
const RSVP_MAX_AGE_MS = 15 * 60 * 1000;

function readBody(req: VercelRequest): Record<string, unknown> | null {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default async function pushRoutes(op: string, req: VercelRequest, res: VercelResponse) {
  if (op === 'config') {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }
    const enabled = isPushConfigured();
    return res.status(200).json({ ok: true, enabled, publicKey: enabled ? getVapidPublicKey() : '' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  if (!hasFirebaseAdmin() || !isPushConfigured()) {
    return res.status(503).json({ ok: false, code: 'PUSH_DISABLED', error: 'Xabarnomalar hali sozlanmagan.' });
  }

  const body = readBody(req);
  if (!body) return res.status(400).json({ ok: false, error: 'Noto‘g‘ri so‘rov.' });

  /* ── Public: a guest replied ─────────────────────────────────────────── */
  if (op === 'rsvp') {
    const guestId = typeof body.guestId === 'string' ? body.guestId.trim() : '';
    const match = guestId.match(GUEST_ID);
    if (!match) return res.status(400).json({ ok: false, error: 'Bad id' });
    const createdMs = Number(match[1]);
    const age = Date.now() - createdMs;
    if (!Number.isFinite(createdMs) || age > RSVP_MAX_AGE_MS || age < -2 * 60 * 1000) {
      return res.status(200).json({ ok: true, skipped: 'stale' });
    }

    const ip = getClientIp(req.headers as Record<string, string | string[] | undefined>, req.socket?.remoteAddress || 'unknown');
    const limit = await checkExternalRateLimit({ key: `push-rsvp:${ip}`, limit: 30, windowMs: 10 * 60 * 1000 });
    if (!limit.allowed) return res.status(429).json({ ok: false, error: 'Too many requests' });

    const db = getRtdb();
    // The guest's browser writes the reply itself; give that write a moment to land.
    let guest: Record<string, unknown> | null = null;
    for (let attempt = 0; attempt < 3 && !guest; attempt++) {
      if (attempt) await sleep(700);
      guest = (await db.ref(`guests/${guestId}`).once('value')).val();
    }
    if (!guest || typeof guest !== 'object') return res.status(200).json({ ok: true, skipped: 'not_found' });

    const invitationId = String(guest.invitationId || '');
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(invitationId)) return res.status(200).json({ ok: true, skipped: 'no_invitation' });
    const invitation = (await db.ref(`invitations/${invitationId}`).once('value')).val() as Record<string, unknown> | null;
    const ownerUid = String(invitation?.ownerUid || invitation?.ownerId || '');
    if (!invitation || !ownerUid || ownerUid === 'anonymous') {
      return res.status(200).json({ ok: true, skipped: 'no_owner' });
    }

    // Exactly one notification per reply, however many times this is called.
    const claim = await db.ref(`pushEvents/rsvp/${guestId}`).transaction((current) => (current ? undefined : Date.now()));
    if (!claim.committed) return res.status(200).json({ ok: true, skipped: 'duplicate' });

    const delivered = await sendPushToUser(ownerUid, (lang) =>
      rsvpMessage(lang, {
        fullName: String(guest!.fullName || ''),
        attending: Boolean(guest!.attending),
        guestCount: Number(guest!.guestCount) || 0,
        message: typeof guest!.message === 'string' ? guest!.message : '',
      })
    );
    return res.status(200).json({ ok: true, delivered });
  }

  /* ── Signed-in customer ──────────────────────────────────────────────── */
  const user = await verifyBearerToken(req.headers.authorization);
  if (!user) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Avval tizimga kiring.' });

  const limit = await checkExternalRateLimit({
    key: `push-${op}:${user.uid}`,
    limit: op === 'test' ? 5 : 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.allowed) {
    return res.status(429).json({ ok: false, error: 'Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring.' });
  }

  if (op === 'subscribe') {
    const subscription = parseSubscription(body.subscription);
    if (!subscription) return res.status(400).json({ ok: false, error: 'Noto‘g‘ri obuna ma’lumoti.' });
    const ua = req.headers['user-agent'];
    await saveSubscription({
      uid: user.uid,
      subscription,
      lang: normalizeLang(body.lang),
      userAgent: Array.isArray(ua) ? ua[0] : ua,
    });
    return res.status(200).json({ ok: true });
  }

  if (op === 'unsubscribe') {
    const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim().slice(0, 1024) : '';
    if (!endpoint) return res.status(400).json({ ok: false, error: 'Noto‘g‘ri so‘rov.' });
    await removeSubscription(user.uid, endpoint);
    return res.status(200).json({ ok: true });
  }

  // op === 'test'
  const delivered = await sendPushToUser(user.uid, (lang) => testMessage(lang));
  return res.status(200).json({ ok: true, delivered });
}

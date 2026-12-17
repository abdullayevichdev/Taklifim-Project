import type { VercelRequest, VercelResponse } from '../_lib/http.js';

/**
 * Single serverless function for Web Push (keeps the deployment under the Vercel Hobby limit).
 *   GET  /api/push/config        → { enabled, publicKey }
 *   POST /api/push/subscribe     (signed in) save this device's subscription
 *   POST /api/push/unsubscribe   (signed in) forget this device
 *   POST /api/push/test          (signed in) send a test notification to my devices
 *   POST /api/push/rsvp          (public)    a guest just replied → notify the invitation owner
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const op = String(req.query.op || '');
  if (!['config', 'subscribe', 'unsubscribe', 'test', 'rsvp'].includes(op)) {
    return res.status(404).json({ ok: false, error: 'Not found' });
  }
  return (await import('../_lib/pushRoutes.js')).default(op, req, res);
}

import { billingEnabled, json } from '../src/server.mjs';

export default function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'method' });
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey?.startsWith('sb_publishable_')) {
    return json(res, 503, { error: 'account_unavailable' });
  }
  return json(res, 200, {
    url, publishableKey,
    google: process.env.GIFTCARD_GOOGLE_LOGIN === '1',
    payment: billingEnabled(),
  });
}

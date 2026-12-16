import { createClient } from '@supabase/supabase-js';

export function json(res, status, data) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

export function billingEnabled() {
  return process.env.GIFTCARD_TEST_CHECKOUT === '1' &&
    process.env.CREEM_TEST_API_KEY?.startsWith('creem_test_') &&
    Boolean(process.env.CREEM_TEST_PRODUCT_ID && process.env.SUPABASE_SECRET_KEY);
}

export function supabaseClient(key) {
  return createClient(process.env.SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function creem(path, body) {
  const response = await fetch('https://test-api.creem.io/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.CREEM_TEST_API_KEY,
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Creem HTTP ' + response.status);
  return response.json();
}

import { billingEnabled, creem, json, supabaseClient } from '../src/server.mjs';

const orderTable = 'giftcard_test_orders';
const amount = 900;
const currency = 'USD';
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function verifyCheckout(checkout, order) {
  const productId = typeof checkout.product === 'string' ? checkout.product : checkout.product?.id;
  if (checkout.mode !== 'test' || checkout.request_id !== order.id || productId !== order.product_id ||
      (order.checkout_id && checkout.id !== order.checkout_id)) {
    throw new Error('Checkout verification failed');
  }
}

function checkoutUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || !(url.hostname === 'creem.io' || url.hostname.endsWith('.creem.io'))) {
    throw new Error('Unexpected checkout host');
  }
  return url.href;
}

function result(data, error) {
  if (error) throw new Error('Order database request failed');
  return data;
}

async function getOrder(database, id, userId) {
  const { data, error } = await database.from(orderTable).select('*')
    .eq('id', id).eq('user_id', userId).maybeSingle();
  return result(data, error);
}

async function startOrder(database, id, userId) {
  const origin = process.env.GIFTCARD_CHECKOUT_ORIGIN;
  if (!origin) throw new Error('Missing checkout origin');
  const { error: createError } = await database.from(orderTable).upsert({
    id,
    user_id: userId,
    amount,
    currency,
    product_id: process.env.CREEM_TEST_PRODUCT_ID,
  }, { onConflict: 'id', ignoreDuplicates: true });
  result(null, createError);
  const order = await getOrder(database, id, userId);
  if (!order) return null;
  if (order.paid_at) return { status: 'paid' };
  if (order.checkout_url) return { status: 'pending', url: checkoutUrl(order.checkout_url) };
  const success = new URL('/account.html', origin);
  success.searchParams.set('order', id);
  const checkout = await creem('checkouts', {
    product_id: order.product_id,
    request_id: order.id,
    success_url: success.href,
  });
  verifyCheckout(checkout, order);
  if (!checkout.id) throw new Error('Missing checkout ID');
  const url = checkoutUrl(checkout.checkout_url);
  const { error } = await database.from(orderTable)
    .update({ checkout_id: checkout.id, checkout_url: url })
    .eq('id', id).eq('user_id', userId).is('checkout_id', null);
  result(null, error);
  const stored = await getOrder(database, id, userId);
  return { status: 'pending', url: checkoutUrl(stored.checkout_url) };
}

async function checkOrder(database, id, userId) {
  const order = await getOrder(database, id, userId);
  if (!order) return null;
  if (order.paid_at) return { status: 'paid' };
  if (!order.checkout_id) return { status: 'pending' };
  const checkout = await creem('checkouts?checkout_id=' + encodeURIComponent(order.checkout_id));
  verifyCheckout(checkout, order);
  if (checkout.status !== 'completed') return { status: 'pending' };
  const paid = checkout.order;
  if (!paid?.id || paid.status !== 'paid' || paid.product !== order.product_id ||
      paid.amount !== order.amount || paid.currency !== order.currency) {
    throw new Error('Payment details did not match order');
  }
  const { error } = await database.from(orderTable)
    .update({ payment_id: paid.id, paid_at: new Date().toISOString() })
    .eq('id', id).eq('user_id', userId).is('paid_at', null);
  result(null, error);
  return { status: 'paid' };
}

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'method' });
  if (!billingEnabled()) return json(res, 503, { error: 'test_checkout_unavailable' });
  const access = req.headers.authorization?.match(/^Bearer (\S+)$/i);
  if (!access) return json(res, 401, { error: 'sign_in_required' });
  const id = new URL(req.url, 'http://localhost').searchParams.get('order');
  if (!idPattern.test(id || '')) return json(res, 400, { error: 'invalid_order' });
  try {
    const { data, error } = await supabaseClient(process.env.SUPABASE_PUBLISHABLE_KEY).auth.getUser(access[1]);
    if (error || !data.user?.email_confirmed_at) return json(res, 401, { error: 'verified_account_required' });
    const database = supabaseClient(process.env.SUPABASE_SECRET_KEY);
    const getResult = req.method === 'POST' ? startOrder : checkOrder;
    const order = await getResult(database, id, data.user.id);
    return order ? json(res, 200, order) : json(res, 404, { error: 'order_not_found' });
  } catch (error) {
    console.error('Test checkout:', error.message);
    return json(res, 502, { error: 'order_service_unavailable' });
  }
}

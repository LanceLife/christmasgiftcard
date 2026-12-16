import { mkdir, readFile, writeFile } from 'node:fs/promises';

const folder = new URL('../.local/', import.meta.url);
const file = new URL('creem.json', folder);
const base = 'https://test-api.creem.io/v1/';

async function post(path, body, key) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers['x-api-key'] = key;
  const response = await fetch(base + path, {
    method: 'POST',
    headers,
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Creem ' + path + ': HTTP ' + response.status);
  return response.json();
}

await mkdir(folder, { recursive: true, mode: 0o700 });
let store;
try {
  store = JSON.parse(await readFile(file, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  store = await post('sandboxes');
  if (!store.apiKey?.startsWith('creem_test_')) throw new Error('缺少测试 API 密钥');
  await writeFile(file, JSON.stringify(store, null, 2), { mode: 0o600, flag: 'wx' });
}
if (!store.productId) {
  const product = await post('products', {
    external_id: 'northnote-checkout-test',
    name: 'Northnote Gift Card · Test',
    description: 'A sandbox purchase to verify checkout. No real charge or delivery.',
    price: 900,
    currency: 'USD',
    billing_type: 'onetime',
    tax_mode: 'inclusive',
    tax_category: 'digital-goods-service',
  }, store.apiKey);
  if (!product.id || product.mode !== 'test') throw new Error('测试商品未确认');
  store.productId = product.id;
  await writeFile(file, JSON.stringify(store, null, 2), { mode: 0o600 });
}
console.log('Creem 测试商店和 9 USD 一次性测试商品已准备。配置保存在 .local/creem.json。');

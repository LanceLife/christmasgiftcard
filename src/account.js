import { createClient } from '@supabase/supabase-js';

const get = (id) => document.getElementById(id);
const notice = get('notice');
const callback = new URL('/account.html', location.origin).href;
const pathMode = {
  '/register': 'signup',
  '/forgot-password': 'recover',
  '/auth/confirm': 'emailAction',
};
const path = location.pathname;
const emailRedirect = new URL('/auth/confirm', location.origin).href;
const actionParams = new URLSearchParams(location.hash.slice(1));
const emailAction = path === '/auth/confirm' ? actionParams.get('action') : null;
const tokenHash = emailAction ? actionParams.get('token_hash') : null;
const orderKey = 'northnote-test-order';
let client;
let mode = pathMode[path] || 'login';
let googleEnabled = false;
let session;
let confirmedOrderId;

function setMode(next) {
  mode = next;
  const titles = {
    login: '登录',
    signup: '创建账号',
    recover: '找回密码',
    reset: '设置新密码',
    emailAction: emailAction === 'recovery' ? '重设密码' : '确认邮箱',
  };
  get('account-title').textContent = titles[next];
  get('submit').textContent = next === 'recover' ? '发送重置邮件' : next === 'reset' ? '保存新密码' : titles[next];
  get('email-label').hidden = next === 'reset';
  get('email').required = next !== 'reset';
  get('password-label').hidden = next === 'recover';
  get('password').required = next !== 'recover';
  get('password').value = '';
  get('password').autocomplete = next === 'login' ? 'current-password' : 'new-password';
  const entry = next === 'login' || next === 'signup';
  get('account-nav').hidden = !entry;
  for (const [id, selected] of [['login-link', next === 'login'], ['register-link', next === 'signup']]) {
    if (selected) get(id).setAttribute('aria-current', 'page');
    else get(id).removeAttribute('aria-current');
  }
  get('google-action').hidden = !entry || !googleEnabled;
  get('recover').hidden = next !== 'login';
  get('back-to-login').hidden = next !== 'recover';
  get('auth-actions').hidden = next === 'reset';
  notice.textContent = next === 'recover' ? '输入你的邮箱，我们会发一封密码重置邮件。' : '';
}

function showSession(current) {
  session = current;
  const emailLanding = mode === 'emailAction';
  get('email-action').hidden = !emailLanding;
  get('auth').hidden = emailLanding || (Boolean(current) && mode !== 'reset');
  get('member').hidden = emailLanding || !current || mode === 'reset';
  if (current && mode !== 'reset' && !emailLanding) {
    get('account-title').textContent = '我的账户';
    get('identity').textContent = current.user.email;
    if (get('member').dataset.user !== current.user.id) {
      get('member').dataset.user = current.user.id;
      confirmedOrderId = null;
      get('order-status').textContent = '';
      get('checkout').textContent = '开始测试结账';
    }
    get('refresh-order').hidden = !orderId();
  }
}

function messageFor(error) {
  const messages = {
    invalid_credentials: '邮箱或密码不正确。',
    email_not_confirmed: '请先打开验证邮件并确认邮箱。',
    over_email_send_rate_limit: '邮件请求过于频繁，请稍后重试。',
    weak_password: '请换一个更安全的密码。',
    otp_expired: '链接已失效，请重新申请。',
    validation_failed: '请检查邮箱格式。',
  };
  return messages[error?.code] || '暂时无法完成，请稍后再试。';
}

async function run(button, action, onError) {
  button.disabled = true;
  try {
    await action();
  } catch (error) {
    onError(error);
  } finally {
    button.disabled = false;
  }
}

get('email-form').onsubmit = (event) => {
  event.preventDefault();
  void run(get('submit'), async () => {
    const email = get('email').value.trim();
    const password = get('password').value;
    const currentMode = mode;
    let result;
    if (currentMode === 'signup') {
      result = await client.auth.signUp({ email, password, options: { emailRedirectTo: emailRedirect } });
    } else if (currentMode === 'recover') {
      result = await client.auth.resetPasswordForEmail(email, { redirectTo: emailRedirect });
    } else if (currentMode === 'reset') {
      result = await client.auth.updateUser({ password });
    } else {
      result = await client.auth.signInWithPassword({ email, password });
    }
    if (result.error) throw result.error;
    get('password').value = '';
    if (currentMode === 'signup' && !result.data.session) {
      notice.textContent = '如果这个邮箱可以注册，请打开邮件中的验证链接。';
    } else if (currentMode === 'recover') {
      notice.textContent = '如果账号存在，请查收密码重置邮件。';
    } else if (currentMode === 'reset') {
      setMode('login');
      showSession(session);
      notice.textContent = '密码已更新。';
    } else {
      notice.textContent = '';
    }
  }, (error) => { notice.textContent = messageFor(error); });
};

get('google').onclick = () => run(get('google'), async () => {
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: callback, queryParams: { prompt: 'select_account' } },
  });
  if (error) throw error;
}, (error) => { notice.textContent = messageFor(error); });

get('logout').onclick = () => run(get('logout'), async () => {
  const { error } = await client.auth.signOut({ scope: 'local' });
  if (error) throw error;
  setMode('login');
  showSession(null);
}, (error) => { notice.textContent = messageFor(error); });

function orderId() {
  const returnOrder = new URL(location.href).searchParams.get('order');
  const id = returnOrder || (session && localStorage.getItem(orderKey + ':' + session.user.id));
  return /^[a-f0-9-]{36}$/i.test(id || '') ? id : null;
}

async function billing(method, id) {
  const url = new URL('/api/billing', location.origin);
  url.searchParams.set('order', id);
  const response = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer ' + session.access_token },
  });
  if (!response.ok) throw new Error('billing unavailable');
  return response.json();
}

const orderStatus = get('order-status');
const checkoutButton = get('checkout');

function showOrder(id, status) {
  const paid = status === 'paid';
  confirmedOrderId = paid ? id : null;
  checkoutButton.textContent = paid ? '再做一笔测试付款' : '继续测试结账';
  orderStatus.textContent = paid ? '测试付款已确认。' : '等待付款确认。若已完成，可稍后刷新。';
}

async function refreshOrder() {
  const id = orderId();
  if (!id) return;
  const userId = session.user.id;
  const result = await billing('GET', id);
  if (session?.user.id === userId && orderId() === id) showOrder(id, result.status);
}

checkoutButton.onclick = () => run(checkoutButton, async () => {
  const key = orderKey + ':' + session.user.id;
  const previous = orderId();
  const id = previous && previous !== confirmedOrderId ? previous : crypto.randomUUID();
  if (id !== previous) {
    history.replaceState(null, '', callback);
    showOrder(id, 'pending');
  }
  localStorage.setItem(key, id);
  get('refresh-order').hidden = false;
  const result = await billing('POST', id);
  if (result.status === 'paid') {
    showOrder(id, result.status);
    return;
  }
  location.assign(result.url);
}, () => { orderStatus.textContent = '无法打开测试收银台，请稍后重试。'; });

get('refresh-order').onclick = () => run(get('refresh-order'), refreshOrder, () => {
  orderStatus.textContent = '暂时无法查询订单。';
});

function prepareEmailConfirmation() {
  const verify = get('verify-email');
  const type = emailAction === 'confirm' ? 'email' : emailAction === 'recovery' ? 'recovery' : null;
  if (!type || !tokenHash) {
    notice.textContent = '这个链接缺少验证信息。请回到登录页重新申请。';
    return;
  }
  verify.hidden = false;
  verify.textContent = type === 'recovery' ? '继续重设密码' : '确认我的邮箱';
  notice.textContent = type === 'recovery'
    ? '确认后，你就可以为 White House Studio 设置新密码。'
    : '确认这个邮箱，即可登录 White House Studio。';
  verify.onclick = () => run(verify, async () => {
    const { data, error } = await client.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error || !data.session) throw error || new Error('email session missing');
    history.replaceState(null, '', callback);
    setMode(type === 'recovery' ? 'reset' : 'login');
    showSession(data.session);
    notice.textContent = type === 'recovery' ? '请输入你的新密码。' : '邮箱已确认。';
    if (type === 'recovery') get('password').focus();
  }, (error) => { notice.textContent = messageFor(error); });
}

async function init() {
  const response = await fetch('/api/config');
  if (!response.ok) throw new Error('configuration unavailable');
  const config = await response.json();
  client = createClient(config.url, config.publishableKey, {
    auth: { flowType: 'pkce', storageKey: 'northnote-auth', detectSessionInUrl: !emailAction },
  });
  googleEnabled = config.google;
  get('billing').hidden = !config.payment;
  const query = new URL(location.href);
  const oauthFailed = query.searchParams.has('error') || actionParams.has('error');
  const legacyCallback = path === '/auth/confirm' && query.searchParams.has('code');
  setMode(legacyCallback ? 'login' : mode);
  if (oauthFailed) notice.textContent = '登录链接无效，或授权已取消。请重新登录。';
  client.auth.onAuthStateChange((event, current) => {
    if (event === 'PASSWORD_RECOVERY' && !emailAction) setMode('reset');
    showSession(current);
    if (current && mode !== 'emailAction' && config.payment && orderId() && ['INITIAL_SESSION', 'SIGNED_IN'].includes(event)) {
      setTimeout(() => refreshOrder().catch(() => { orderStatus.textContent = '暂时无法查询订单。'; }), 0);
    }
  });
  const { error } = await client.auth.getSession();
  if (mode === 'emailAction') {
    showSession(null);
    prepareEmailConfirmation();
  } else if (error) {
    showSession(null);
    notice.textContent = '登录链接已失效或在其他浏览器打开，请重新申请。';
  }
  if (oauthFailed) history.replaceState(null, '', callback);
}

init().catch(() => { notice.textContent = '账户服务暂不可用。'; });

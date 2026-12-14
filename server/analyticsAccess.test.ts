import assert from 'node:assert/strict';
import { test } from 'node:test';
import app from './app.ts';

/**
 * Аналитика читается только администратором — в тестах это демо-админ
 * admin@example.com: ADMIN_EMAILS не задан. Состояние общее, тесты идут по порядку.
 */

test('аналитику читает только администратор: гость — 401, пользователь — 403, админ — 200', async () => {
  const alice = (await login('alice@example.com')).cookie;
  const admin = (await login('admin@example.com')).cookie;

  for (const path of ['/api/analytics/overview', '/api/analytics/history']) {
    assert.equal((await app.request(path)).status, 401, path);

    const forbidden = await app.request(path, { headers: { cookie: alice } });
    assert.equal(forbidden.status, 403, path);
    assert.deepEqual(await forbidden.json(), { message: 'Нужны права администратора' });

    assert.equal((await app.request(path, { headers: { cookie: admin } })).status, 200, path);
  }
});

test('признак администратора приходит с ответами входа и «кто я»', async () => {
  const alice = await login(' Alice@Example.com ');
  const admin = await login('admin@example.com');

  assert.deepEqual(alice.body, { email: 'alice@example.com', isAdmin: false });
  assert.deepEqual(admin.body, { email: 'admin@example.com', isAdmin: true });
  assert.deepEqual(await me(alice.cookie), { email: 'alice@example.com', isAdmin: false });
  assert.deepEqual(await me(admin.cookie), { email: 'admin@example.com', isAdmin: true });
});

async function login(email: string): Promise<{ body: unknown; cookie: string }> {
  const response = await app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const setCookie = response.headers.get('set-cookie');
  if (response.status !== 200 || setCookie === null) throw new Error(`Не удалось войти как ${email}`);
  return { body: await response.json(), cookie: setCookie.split(';')[0] };
}

async function me(cookie: string): Promise<unknown> {
  return (await app.request('/api/auth/me', { headers: { cookie } })).json();
}

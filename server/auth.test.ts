import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { after, test } from 'node:test';

/**
 * Авторизация и избранное проверяются без выхода в сеть: TVmaze подменён
 * локальной заглушкой с двумя сериалами. Приложение импортируется после
 * запуска заглушки — она задаёт TVMAZE_BASE_URL.
 */

const upstream = createServer((_request, response) => {
  response.setHeader('content-type', 'application/json');
  response.end(JSON.stringify([1, 2].map((id) => ({ score: 1, show: { id, name: `Show ${id}` } }))));
}).listen(0, '127.0.0.1');

const appPromise = once(upstream, 'listening').then(async () => {
  const address = upstream.address();
  if (address === null || typeof address === 'string') throw new Error('Сервер не получил порт');
  process.env.TVMAZE_BASE_URL = `http://127.0.0.1:${address.port}`;
  return (await import('./app.ts')).default;
});

after(() => {
  upstream.close();
  upstream.closeAllConnections();
});

test('вход: email обрезается и приводится к нижнему регистру, сессия уходит в защищённую cookie', async () => {
  const { status, body, cookie, setCookie } = await call('POST', '/api/auth/login', {
    json: { email: '  Alice@Example.com ' },
  });

  assert.equal(status, 200);
  assert.deepEqual(body, { email: 'alice@example.com', isAdmin: false });
  assert.match(setCookie ?? '', /^session=[^;]+; Path=\/; HttpOnly; Secure; SameSite=Lax$/);
  assert.match(cookie ?? '', /^session=[^;]+$/);
});

test('вход без корректного email отклоняется и не выдаёт cookie', async () => {
  for (const json of [{ email: 'not-an-email' }, { email: ' ' }, {}, { email: 42 }]) {
    const { status, setCookie } = await call('POST', '/api/auth/login', { json });
    assert.equal(status, 400, JSON.stringify(json));
    assert.equal(setCookie, null);
  }
});

test('кто я: гость получает null, вошедший — свой email; выход завершает сессию', async () => {
  assert.deepEqual((await call('GET', '/api/auth/me')).body, { email: null, isAdmin: false });

  const { cookie } = await call('POST', '/api/auth/login', { json: { email: 'alice@example.com' } });
  assert.deepEqual((await call('GET', '/api/auth/me', { cookie })).body, { email: 'alice@example.com', isAdmin: false });

  const logout = await call('POST', '/api/auth/logout', { cookie });
  assert.equal(logout.status, 204);
  assert.match(logout.setCookie ?? '', /^session=; Max-Age=0; .*HttpOnly/);
  assert.deepEqual((await call('GET', '/api/auth/me', { cookie })).body, { email: null, isAdmin: false });
});

test('гость не может ни посмотреть, ни изменить избранное', async () => {
  const requests: [Method, string][] = [
    ['GET', '/api/favorites'],
    ['PUT', '/api/favorites/1'],
    ['DELETE', '/api/favorites/1'],
  ];
  for (const [method, path] of requests) {
    const { status } = await call(method, path);
    assert.equal(status, 401, `${method} ${path}`);
  }
});

test('избранное персонально и переживает выход и повторный вход', async () => {
  assert.equal((await call('GET', '/api/shows?q=alpha')).status, 200); // так сервер узнаёт сериалы
  const alice = await loginAs('alice@example.com');
  const bob = await loginAs('bob@example.com');

  assert.equal((await call('PUT', '/api/favorites/1', { cookie: alice })).status, 204);
  assert.equal((await call('PUT', '/api/favorites/2', { cookie: alice })).status, 204);
  assert.equal((await call('PUT', '/api/favorites/2', { cookie: bob })).status, 204);
  assert.deepEqual(favoriteIds(await call('GET', '/api/favorites', { cookie: alice })), [1, 2]);
  assert.deepEqual(favoriteIds(await call('GET', '/api/favorites', { cookie: bob })), [2]);

  assert.equal((await call('DELETE', '/api/favorites/1', { cookie: alice })).status, 204);

  await call('POST', '/api/auth/logout', { cookie: alice });
  const again = await loginAs('alice@example.com');
  assert.deepEqual(favoriteIds(await call('GET', '/api/favorites', { cookie: again })), [2]);
  assert.deepEqual(favoriteIds(await call('GET', '/api/favorites', { cookie: bob })), [2]);
});

test('нельзя добавить сериал, которого сервер не отдавал', async () => {
  const alice = await loginAs('alice@example.com');
  const { status, body } = await call('PUT', '/api/favorites/999', { cookie: alice });

  assert.equal(status, 404);
  assert.deepEqual(body, { message: 'Сериал не найден' });
});

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface Reply {
  status: number;
  body: unknown;
  /** заголовок Set-Cookie из ответа */
  setCookie: string | null;
  /** cookie сессии, с которой дальше идёт клиент */
  cookie: string | null;
}

async function call(
  method: Method,
  path: string,
  options: { cookie?: string | null; json?: unknown } = {},
): Promise<Reply> {
  const response = await (await appPromise).request(path, {
    method,
    headers: {
      ...(options.json === undefined ? {} : { 'content-type': 'application/json' }),
      ...(options.cookie == null ? {} : { cookie: options.cookie }),
    },
    body: options.json === undefined ? undefined : JSON.stringify(options.json),
  });
  const setCookie = response.headers.get('set-cookie');

  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
    setCookie,
    cookie: setCookie === null ? (options.cookie ?? null) : setCookie.split(';')[0],
  };
}

async function loginAs(email: string): Promise<string> {
  const { status, cookie } = await call('POST', '/api/auth/login', { json: { email } });
  if (status !== 200 || cookie === null || !cookie.startsWith('session=')) {
    throw new Error(`Не удалось войти как ${email}`);
  }
  return cookie;
}

function favoriteIds({ body }: Reply): unknown[] {
  if (typeof body !== 'object' || body === null || !('shows' in body) || !Array.isArray(body.shows)) {
    throw new Error(`Неожиданный ответ: ${JSON.stringify(body)}`);
  }
  return body.shows.map(
    (show: unknown) => (typeof show === 'object' && show !== null && 'id' in show ? show.id : null),
  );
}

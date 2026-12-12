import assert from 'node:assert/strict';
import { test } from 'node:test';
import app from './app.ts';
import { analyticsEvents } from './store.ts';

/**
 * События аналитики живут в памяти и в TVmaze не ходят, поэтому сетевая
 * заглушка не нужна. Состояние общее для всех клиентов, тесты идут по порядку.
 * Администратор — демо-админ: ADMIN_EMAILS в тестах не задан.
 */

const VIEWPORT = '1280x720';
const USER_AGENT = 'TestBrowser/1.0';
const admin = login('admin@example.com');

test('события гостя попадают в анонимную группу; пакет запоминает User-Agent и размер окна', async () => {
  const sent = [event({ timestamp: 1_000 }), event({ name: 'search', params: { query: 'lost' }, timestamp: 2_000 })];
  assert.equal((await send(sent)).status, 204);

  assert.deepEqual(await history(null), { total: 2, events: sent.map(stored).reverse() }); // новые сверху
  assert.deepEqual((await get('/api/analytics/overview')).anonymous, {
    email: null,
    eventCount: 2,
    visitCount: 1,
    firstEventAt: 1_000,
    lastEventAt: 2_000,
  });
});

test('события пользователей хранятся по email: у каждого своя история, в списке — от недавних к старым', async () => {
  await send([
    event({ email: ' Alice@Example.com ', timestamp: 3_000 }),
    event({ email: 'bob@example.com', name: 'favorite_add', params: { showId: 1, title: 'Lost' }, timestamp: 4_000 }),
  ]);

  const alice = event({ email: 'alice@example.com', timestamp: 3_000 });
  assert.deepEqual(await history('alice@example.com'), { total: 1, events: [stored(alice)] });
  assert.deepEqual(await history('nobody@example.com'), { total: 0, events: [] });
  assert.equal((await history(null)).total, 2); // гости не видят чужих событий

  const overview = await get('/api/analytics/overview');
  assert.deepEqual(overview.users, [
    { email: 'bob@example.com', eventCount: 1, visitCount: 1, firstEventAt: 4_000, lastEventAt: 4_000 },
    { email: 'alice@example.com', eventCount: 1, visitCount: 1, firstEventAt: 3_000, lastEventAt: 3_000 },
  ]);
  assert.deepEqual(overview.summary, { eventCount: 4, eventsByName: { page_view: 2, search: 1, favorite_add: 1 } });
});

test('невалидная обёртка даёт 400, неверные события внутри пакета пропускаются', async () => {
  const bodies: unknown[] = [{}, { events: 'page_view' }, { events: [] }, { events: Array.from({ length: 51 }, () => event()) }];
  for (const body of bodies) {
    assert.equal((await post(body)).status, 400, JSON.stringify(body));
  }
  const malformed = await app.request('/api/analytics/events', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{not json',
  });
  assert.equal(malformed.status, 400);

  const broken: unknown[] = [
    null,
    event({ name: 'Not An Event' }),
    event({ timestamp: 'now' }),
    event({ path: 'favorites' }),
    event({ sessionId: '' }),
    event({ params: [] }),
    event({ params: { query: { nested: true } } }),
    event({ params: { query: 'x'.repeat(501) } }),
    event({ params: Object.fromEntries(Array.from({ length: 21 }, (_, index) => [`p${index}`, index])) }),
  ];
  const valid = [
    event({ name: 'genre_select', params: { genre: null }, timestamp: 6_000 }),
    event({ name: 'page_change', params: { from: 1, to: 2 }, timestamp: 7_000 }),
  ];
  assert.equal((await send([...broken, ...valid])).status, 204);

  const anonymous = await history(null);
  assert.equal(anonymous.total, 4); // два события первого теста и два валидных из пакета
  assert.ok(Array.isArray(anonymous.events));
  assert.deepEqual(anonymous.events.slice(0, 2), valid.map(stored).reverse());

  // слишком длинный адрес — не пользователь: событие остаётся, но уходит гостям
  await send([event({ email: 'x'.repeat(255), timestamp: 8_000 })]);
  assert.equal((await history('x'.repeat(255))).total, 0);
  assert.equal((await history(null)).total, 5);
});

test('хранилище ограничено: при переполнении вытесняются самые старые события', async () => {
  // 5100 новых событий занимают хранилище целиком — вместе с событиями прошлых тестов
  for (let batch = 0; batch < 102; batch += 1) {
    await send(Array.from({ length: 50 }, (_, index) => event({ timestamp: 10_000 + batch * 50 + index })));
  }

  assert.equal(analyticsEvents.length, 5000);
  assert.equal(analyticsEvents[0]?.timestamp, 10_100); // старые события и первые 100 новых вытеснены
  assert.equal(analyticsEvents.at(-1)?.timestamp, 15_099);
  assert.equal((await history(null)).total, 5000);
});

function event(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return { name: 'page_view', timestamp: 0, path: '/', params: {}, email: null, sessionId: 'visit-1', ...overrides };
}

/** Событие в том виде, в каком его хранит сервер. */
function stored(event: Record<string, unknown>): Record<string, unknown> {
  return { ...event, userAgent: USER_AGENT, viewport: VIEWPORT };
}

function send(events: unknown[]): Promise<Response> {
  return post({ viewport: VIEWPORT, events });
}

async function post(body: unknown): Promise<Response> {
  return app.request('/api/analytics/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': USER_AGENT },
    body: JSON.stringify(body),
  });
}

/** История пользователя; без email — общая история гостей. */
function history(user: string | null): Promise<Record<string, unknown>> {
  return get(`/api/analytics/history${user === null ? '' : `?user=${encodeURIComponent(user)}`}`);
}

async function get(path: string): Promise<Record<string, unknown>> {
  const response = await app.request(path, { headers: { cookie: (await admin).cookie } });
  assert.equal(response.status, 200, path);
  const body: unknown = await response.json();
  if (!isRecord(body)) throw new Error(`Неожиданный ответ: ${JSON.stringify(body)}`);
  return body;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function login(email: string): Promise<{ cookie: string }> {
  const response = await app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const setCookie = response.headers.get('set-cookie');
  if (response.status !== 200 || setCookie === null) throw new Error(`Не удалось войти как ${email}`);
  return { cookie: setCookie.split(';')[0] };
}

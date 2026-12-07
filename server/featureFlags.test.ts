import assert from 'node:assert/strict';
import { test } from 'node:test';
import app from './app.ts';

/**
 * Фича-флаги живут в памяти приложения и не ходят в TVmaze, поэтому сетевая
 * заглушка не нужна. Состояние общее для всех клиентов, тесты идут по порядку.
 */

const ALL_ON = { showCardGenres: true, showCardRating: true, showCardSummary: true };

test('значения по умолчанию читает любой клиент без авторизации', async () => {
  assert.deepEqual(await getFlags('/api/feature-flags'), ALL_ON);
});

test('неизвестное имя флага даёт 404, неверное значение — 400; состояние не меняется', async () => {
  for (const name of ['unknown', 'toString']) {
    const reply = await app.request(`/api/feature-flags/${name}?value=false`);
    assert.equal(reply.status, 404, name);
    assert.deepEqual(await reply.json(), { message: 'Флаг не найден' });
  }
  for (const query of ['', '?value', '?value=maybe', '?value=1', '?value=TRUE']) {
    const reply = await app.request(`/api/feature-flags/showCardGenres${query}`);
    assert.equal(reply.status, 400, query);
  }

  assert.deepEqual(await getFlags('/api/feature-flags'), ALL_ON);
});

test('флаг меняется GET-запросом из браузера и сразу виден остальным', async () => {
  const reply = await app.request('/api/feature-flags/showCardSummary?value=false');
  const summaryOff = { ...ALL_ON, showCardSummary: false };

  assert.equal(reply.status, 200);
  assert.deepEqual(flagsIn(await reply.json()), summaryOff); // ответ подтверждает новое состояние
  assert.deepEqual(await getFlags('/api/feature-flags'), summaryOff);
  assert.deepEqual(await getFlags('/api/feature-flags/showCardRating?value=false'), {
    ...summaryOff,
    showCardRating: false,
  });
});

test('стрим: состояние приходит при подключении и каждому клиенту после изменения', { timeout: 5_000 }, async () => {
  const first = await openStream();
  const second = await openStream();
  const expected = await getFlags('/api/feature-flags');

  assert.deepEqual(await first.next(), expected);
  assert.deepEqual(await second.next(), expected);

  await app.request('/api/feature-flags/showCardSummary?value=true');
  const changed = await getFlags('/api/feature-flags');
  assert.deepEqual(await first.next(), changed);
  assert.deepEqual(await second.next(), changed);

  await first.cancel();
  await second.cancel();
});

test('стрим: сервер пингует каждые 10 секунд, чтобы клиент замечал оборванное соединение', { timeout: 5_000 }, async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const stream = await openStream();
  await stream.next(); // состояние при подключении

  t.mock.timers.tick(10_000);
  assert.equal(await stream.nextRaw(), 'event: ping\ndata: ping');
  await stream.cancel();
});

async function getFlags(path: string): Promise<unknown> {
  const response = await app.request(path);
  assert.equal(response.status, 200);
  return flagsIn(await response.json());
}

function flagsIn(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null || !('flags' in raw)) {
    throw new Error(`Неожиданный ответ: ${JSON.stringify(raw)}`);
  }
  return raw.flags;
}

/** Читает SSE-ответ по одному событию; буферизует, пока событие не придёт целиком. */
async function openStream() {
  const response = await app.request('/api/feature-flags/stream');
  assert.equal(response.headers.get('content-type'), 'text/event-stream');
  if (response.body === null) throw new Error('У ответа нет потока');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  const readRaw = async (): Promise<string> => {
    for (;;) {
      const boundary = buffer.indexOf('\n\n');
      if (boundary !== -1) {
        const raw = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        return raw;
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('Поток закрылся раньше события');
      buffer += decoder.decode(value);
    }
  };

  return {
    /** Данные одного события в виде JSON. */
    next: async (): Promise<unknown> => JSON.parse((await readRaw()).slice('data: '.length)),
    /** Одно событие целиком, без завершающей пустой строки. */
    nextRaw: readRaw,
    cancel: () => reader.cancel(),
  };
}

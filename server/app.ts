import { Hono } from 'hono';
import type { MiddlewareHandler } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { streamSSE } from 'hono/streaming';
import type { CookieOptions } from 'hono/utils/cookie';
import { validator } from 'hono/validator';
import { addFavorite } from './tasks/addFavorite.ts';
import { getSessionEmail } from './tasks/getSessionEmail.ts';
import { isAdmin } from './tasks/isAdmin.ts';
import { listAnalyticsHistory } from './tasks/listAnalyticsHistory.ts';
import { listAnalyticsOverview } from './tasks/listAnalyticsOverview.ts';
import { listFavorites } from './tasks/listFavorites.ts';
import { listFeatureFlags } from './tasks/listFeatureFlags.ts';
import { listShows } from './tasks/listShows.ts';
import { login } from './tasks/login.ts';
import { logout } from './tasks/logout.ts';
import { recordEvents } from './tasks/recordEvents.ts';
import { removeFavorite } from './tasks/removeFavorite.ts';
import { setFeatureFlag, subscribeFeatureFlags } from './tasks/setFeatureFlag.ts';
import type { AnalyticsEventInput, AnalyticsParamValue } from './types.ts';

const SESSION_COOKIE = 'session';
// httpOnly прячет токен от JS страницы, SameSite=Lax не даёт чужому сайту отправить cookie вместе с запросом
const SESSION_COOKIE_OPTIONS: CookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'Lax',
  secure: true,
};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// имя события задаёт клиент (page_view, search…), поэтому проверяется только форма
const EVENT_NAME = /^[a-z][a-z0-9_]{0,63}$/;
const MAX_EVENTS_PER_BATCH = 50;
const MAX_PARAM_COUNT = 20;
const MAX_PARAM_LENGTH = 500;
const MAX_PATH_LENGTH = 2048;
const MAX_EMAIL_LENGTH = 254;
const MAX_ID_LENGTH = 64;
const MAX_VIEWPORT_LENGTH = 20;
// пинг держит поток живым; клиент ждёт сообщения не дольше 30 секунд (src/lib/FeatureFlags/core/openFlagsStream.ts)
const STREAM_PING_MS = 10_000;

const app = new Hono<{ Variables: { email: string } }>();

app.get(
  '/api/shows',
  validator('query', (value, c) => {
    const query = typeof value.q === 'string' ? value.q.trim() : '';
    const page = Number(value.page ?? 1);

    if (query === '') {
      return c.json({ message: 'Параметр "q" не должен быть пустым' }, 400);
    }
    if (!Number.isInteger(page) || page < 1) {
      return c.json({ message: 'Параметр "page" должен быть целым числом от 1' }, 400);
    }

    return { query, genre: getString(value.genre), page };
  }),
  async (c) => c.json(await listShows(c.req.valid('query'))),
);

app.post(
  '/api/auth/login',
  validator('json', (value, c) => {
    // пробелы по краям и регистр не должны превращать один email в разных пользователей
    const email = typeof value.email === 'string' ? value.email.trim().toLowerCase() : '';
    if (!EMAIL_PATTERN.test(email)) {
      return c.json({ message: 'Введите корректный email' }, 400);
    }

    return { email };
  }),
  (c) => {
    logout(getCookie(c, SESSION_COOKIE)); // повторный вход под другим email завершает прошлую сессию
    const { email } = c.req.valid('json');
    setCookie(c, SESSION_COOKIE, login(email), SESSION_COOKIE_OPTIONS);
    return c.json({ email, isAdmin: isAdmin(email) });
  },
);

app.post('/api/auth/logout', (c) => {
  logout(getCookie(c, SESSION_COOKIE));
  deleteCookie(c, SESSION_COOKIE, SESSION_COOKIE_OPTIONS);
  return c.body(null, 204);
});

app.get('/api/auth/me', (c) => {
  const email = getSessionEmail(getCookie(c, SESSION_COOKIE));
  return c.json({ email, isAdmin: email !== null && isAdmin(email) });
});

// Избранное доступно только авторизованным: без действующей сессии любой запрос получает 401.
// Шаблон /api/favorites/* покрывает и сам путь /api/favorites.
app.use('/api/favorites/*', async (c, next) => {
  const email = getSessionEmail(getCookie(c, SESSION_COOKIE));
  if (email === null) return c.json({ message: 'Нужна авторизация' }, 401);

  c.set('email', email);
  await next();
});

app.get('/api/favorites', (c) => c.json({ shows: listFavorites(c.get('email')) }));

app.put('/api/favorites/:id', (c) => {
  if (!addFavorite(c.get('email'), Number(c.req.param('id')))) {
    return c.json({ message: 'Сериал не найден' }, 404);
  }

  return c.body(null, 204);
});

app.delete('/api/favorites/:id', (c) => {
  removeFavorite(c.get('email'), Number(c.req.param('id')));
  return c.body(null, 204);
});

// Фича-флаги общие для всех пользователей и живут до перезапуска сервера.
app.get('/api/feature-flags', (c) => c.json({ flags: listFeatureFlags() }));

// Стрим рассылает состояние всем подключённым: при подключении и после каждого изменения.
// Роут выше `/api/feature-flags/:name`: иначе «stream» читалось бы как имя флага.
app.get('/api/feature-flags/stream', (c) =>
  streamSSE(c, async (stream) => {
    // подписка раньше первого сообщения: изменение между ними не потеряется
    const unsubscribe = subscribeFeatureFlags((flags) => stream.writeSSE({ data: JSON.stringify(flags) }));
    const ping = setInterval(() => stream.writeSSE({ event: 'ping', data: 'ping' }), STREAM_PING_MS);
    await stream.writeSSE({ data: JSON.stringify(listFeatureFlags()) });
    // поток открыт, пока клиент подключён: onAbort завершает ожидание и снимает подписку
    await new Promise<void>((resolve) => stream.onAbort(resolve));
    clearInterval(ping);
    unsubscribe();
  }),
);

// Флаг меняется прямо из браузера: имя — в пути, значение — в запросе.
app.get(
  '/api/feature-flags/:name',
  validator('query', (value, c) => {
    const raw = value.value;
    if (raw !== 'true' && raw !== 'false') {
      return c.json({ message: 'Параметр "value" должен быть true или false' }, 400);
    }

    return { value: raw === 'true' };
  }),
  (c) => {
    if (!setFeatureFlag(c.req.param('name'), c.req.valid('query').value)) {
      return c.json({ message: 'Флаг не найден' }, 404);
    }

    return c.json({ flags: listFeatureFlags() });
  },
);

// Аналитику читает только администратор: без сессии — 401, без прав — 403.
const requireAdmin: MiddlewareHandler<{ Variables: { email: string } }> = async (c, next) => {
  const email = getSessionEmail(getCookie(c, SESSION_COOKIE));
  if (email === null) return c.json({ message: 'Нужна авторизация' }, 401);
  if (!isAdmin(email)) return c.json({ message: 'Нужны права администратора' }, 403);

  c.set('email', email);
  await next();
};

// События присылают все клиенты, включая гостей; читают их только администраторы.
app.post(
  '/api/analytics/events',
  validator('json', (value, c) => {
    if (
      !isRecord(value) ||
      !Array.isArray(value.events) ||
      value.events.length === 0 ||
      value.events.length > MAX_EVENTS_PER_BATCH
    ) {
      return c.json({ message: `«events» — массив от 1 до ${MAX_EVENTS_PER_BATCH} событий` }, 400);
    }

    // неверный формат отдельных событий не должен терять пакет: они пропускаются
    const events = value.events.map(toAnalyticsEvent).filter((event): event is AnalyticsEventInput => event !== null);
    return { events, viewport: isShortString(value.viewport, MAX_VIEWPORT_LENGTH) ? value.viewport : '' };
  }),
  (c) => {
    recordEvents(c.req.valid('json'), c.req.header('user-agent'));
    return c.body(null, 204);
  },
);

app.use('/api/analytics/overview', requireAdmin);
app.use('/api/analytics/history', requireAdmin);
app.get('/api/analytics/overview', (c) => c.json(listAnalyticsOverview()));
app.get('/api/analytics/history', (c) => c.json(listAnalyticsHistory(c.req.query('user'))));

function getString(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isShortString(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.length <= maxLength;
}

function isPath(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('/') && value.length <= MAX_PATH_LENGTH;
}

function isId(value: unknown): value is string {
  return isShortString(value, MAX_ID_LENGTH) && value !== '';
}

/**
 * Валидирует событие на границе; неверный формат — null, и событие
 * отбрасывается целиком. Кто выполнил действие, сообщает клиент: событие
 * относится к моменту действия, а не к сессии на сервере.
 */
function toAnalyticsEvent(raw: unknown): AnalyticsEventInput | null {
  if (
    !isRecord(raw) ||
    typeof raw.name !== 'string' ||
    !EVENT_NAME.test(raw.name) ||
    typeof raw.timestamp !== 'number' ||
    !Number.isFinite(raw.timestamp) ||
    !isPath(raw.path) ||
    !isId(raw.sessionId)
  ) {
    return null;
  }

  const params = toAnalyticsParams(raw.params);
  if (params === null) return null;

  return {
    name: raw.name,
    timestamp: raw.timestamp,
    path: raw.path,
    params,
    // как при входе: без пробелов по краям и в нижнем регистре; пустой адрес — гость
    email: isShortString(raw.email, MAX_EMAIL_LENGTH) && raw.email.trim() !== '' ? raw.email.trim().toLowerCase() : null,
    sessionId: raw.sessionId,
  };
}

/** Параметры — плоский объект из примитивов; что-то другое (вложенность, длинные строки) — неверный формат. */
function toAnalyticsParams(raw: unknown): Record<string, AnalyticsParamValue> | null {
  if (!isRecord(raw)) return null;

  const params: [string, AnalyticsParamValue][] = [];
  for (const [key, value] of Object.entries(raw)) {
    if (params.length >= MAX_PARAM_COUNT || !isShortString(key, MAX_ID_LENGTH) || !isParamValue(value)) return null;
    params.push([key, value]);
  }
  return Object.fromEntries(params);
}

function isParamValue(value: unknown): value is AnalyticsParamValue {
  if (value === null || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  return isShortString(value, MAX_PARAM_LENGTH);
}

export default app;

import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { streamSSE } from 'hono/streaming';
import type { CookieOptions } from 'hono/utils/cookie';
import { validator } from 'hono/validator';
import { addFavorite } from './tasks/addFavorite.ts';
import { getSessionEmail } from './tasks/getSessionEmail.ts';
import { listFavorites } from './tasks/listFavorites.ts';
import { listFeatureFlags } from './tasks/listFeatureFlags.ts';
import { listShows } from './tasks/listShows.ts';
import { login } from './tasks/login.ts';
import { logout } from './tasks/logout.ts';
import { removeFavorite } from './tasks/removeFavorite.ts';
import { setFeatureFlag, subscribeFeatureFlags } from './tasks/setFeatureFlag.ts';

const SESSION_COOKIE = 'session';
// httpOnly прячет токен от JS страницы, SameSite=Lax не даёт чужому сайту отправить cookie вместе с запросом
const SESSION_COOKIE_OPTIONS: CookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'Lax',
  secure: true,
};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
    return c.json({ email });
  },
);

app.post('/api/auth/logout', (c) => {
  logout(getCookie(c, SESSION_COOKIE));
  deleteCookie(c, SESSION_COOKIE, SESSION_COOKIE_OPTIONS);
  return c.body(null, 204);
});

app.get('/api/auth/me', (c) => c.json({ email: getSessionEmail(getCookie(c, SESSION_COOKIE)) }));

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

function getString(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

export default app;

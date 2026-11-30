import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { fileURLToPath } from 'node:url';
import app from './app.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

// фронтенд и API на одном origin — CORS не нужен; в dev фронтенд отдаёт Vite
app.get('*', serveStatic({ root: dist }));
// SPA: адреса страниц (/login, /favorites) отдают index.html — путь разбирает роутер на клиенте;
// API и пути с расширением файла (старые assets после деплоя) остаются с 404
app.get('*', async (c, next) => {
  if (c.req.path.startsWith('/api/') || c.req.path.includes('.', c.req.path.lastIndexOf('/'))) {
    return c.notFound();
  }
  await next();
}, serveStatic({ root: dist, path: 'index.html' }));

const port = Number(process.env.PORT ?? 3000);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`ts-shows is listening on port ${info.port}`);
});

/** Страница, на которой произошло действие: путь без параметров и хеша. */
export function readCurrentPath(): string {
  return window.location.pathname;
}

/** Откуда пришли на сайт: адрес предыдущей страницы или null при прямом заходе. */
export function readReferrer(): string | null {
  return document.referrer === '' ? null : document.referrer;
}

/** Размер окна вкладки, например «1280x720». */
export function readViewport(): string {
  return `${window.innerWidth}x${window.innerHeight}`;
}

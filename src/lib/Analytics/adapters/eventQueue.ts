import { sendEvents } from '../../../api/analytics';
import type { AnalyticsEvent } from '../../../types/analytics';
import { readViewport } from '../core/pageContext';

/** Как долго событие ждёт соседей, прежде чем уйти пакетом. */
const FLUSH_INTERVAL_MS = 3000;
/** Столько событий уходят, не дожидаясь окна. */
const MAX_BATCH_SIZE = 20;
/** Очередь не растёт бесконечно: при переполнении вытесняются самые старые события. */
const MAX_QUEUE_SIZE = 200;
/** Сколько раз пакет пробует отправиться, пока сеть или сервер недоступны. */
const MAX_SEND_ATTEMPTS = 5;
/** Пауза перед повтором растёт вдвое: 1, 2, 4, 8 секунд. */
const RETRY_BASE_MS = 1000;

let queue: AnalyticsEvent[] = [];
let timerId: number | undefined;
let isSending = false;
let attempts = 0;

/** Кладёт событие в очередь и назначает отправку. */
export function enqueueEvent(event: AnalyticsEvent): void {
  queue.push(event);
  queue = queue.slice(-MAX_QUEUE_SIZE);
  if (queue.length >= MAX_BATCH_SIZE) void flushEvents();
  else scheduleFlush();
}

/**
 * Отправляет всё накопленное одним пакетом. Пока пакет в полёте, второй не
 * начинается: события, пришедшие следом, ждут следующей отправки.
 */
export async function flushEvents(): Promise<void> {
  window.clearTimeout(timerId);
  timerId = undefined;
  if (isSending || queue.length === 0) return;

  const events = queue;
  queue = [];
  isSending = true;
  try {
    await sendEvents({ events, viewport: readViewport() });
    attempts = 0;
  } catch {
    attempts += 1;
    // сеть или сервер недоступны: пакет возвращается в начало очереди, но не бесконечно
    if (attempts < MAX_SEND_ATTEMPTS) queue = [...events, ...queue];
  } finally {
    isSending = false;
  }
  scheduleFlush();
}

/** Назначает отправку: после окна, а после сбоя сети — с растущей паузой. */
function scheduleFlush(): void {
  if (timerId !== undefined || queue.length === 0) return;

  const delayMs = attempts === 0 ? FLUSH_INTERVAL_MS : RETRY_BASE_MS * 2 ** (attempts - 1);
  timerId = window.setTimeout(() => {
    timerId = undefined;
    void flushEvents();
  }, delayMs);
}

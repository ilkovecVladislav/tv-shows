const STREAM_PATH = '/api/feature-flags/stream';
/** Пауза перед переподключением, когда браузер сам его не выполняет. */
const RECONNECT_MS = 3000;
/** Соединение без сообщений дольше считается оборванным; сервер пингует каждые 10 секунд (server/app.ts). */
const DEAD_AFTER_MS = 30_000;

/**
 * Открывает серверный поток фича-флагов и передаёт каждому сообщению его
 * текст. Обрыв обнаруживается двумя способами: закрытое соединение браузер
 * переподключает сам (а если закрылось окончательно, например API недоступен,
 * — переподключаемся мы); соединение, из которого перестали приходить
 * сообщения, хотя оно считается открытым, пересоздаём — так висит ответ после
 * перезапуска API за dev-прокси. Возвращённая функция закрывает поток и
 * отменяет переподключение.
 */
export function openFlagsStream(onMessage: (data: string) => void): () => void {
  let retryId: number | undefined;
  let watchdogId: number | undefined;

  function connect(): EventSource {
    const source = new EventSource(STREAM_PATH);
    source.onmessage = (event) => onMessage(event.data);
    // пинг сервера — тоже активность: он подтверждает, что соединение живо
    source.addEventListener('ping', touch);
    source.onerror = () => {
      // CONNECTING — браузер переподключится сам; CLOSED — соединение оборвалось окончательно
      if (source.readyState !== EventSource.CLOSED) return;
      source.close();
      retryId = window.setTimeout(() => {
        current = connect();
      }, RECONNECT_MS);
    };
    touch();
    return source;
  }

  function touch(): void {
    window.clearTimeout(watchdogId);
    watchdogId = window.setTimeout(() => {
      if (current.readyState !== EventSource.OPEN) {
        touch(); // браузер переподключается сам — только следим дальше
        return;
      }
      current.close();
      current = connect();
    }, DEAD_AFTER_MS);
  }

  let current = connect();
  return () => {
    window.clearTimeout(retryId);
    window.clearTimeout(watchdogId);
    current.close();
  };
}

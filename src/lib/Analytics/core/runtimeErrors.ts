/**
 * Подписка на ошибки, которые приложение не перехватило: непойманные
 * исключения и отклонённые промисы. События загрузки ресурсов не всплывают
 * до window, поэтому сюда попадают только ошибки скриптов.
 * Возвращённая функция снимает подписки.
 */
export function subscribeRuntimeErrors(onError: (message: string) => void): () => void {
  const onErrorEvent = (event: ErrorEvent) => onError(event.message);
  const onRejection = (event: PromiseRejectionEvent) => {
    onError(event.reason instanceof Error ? event.reason.message : String(event.reason));
  };

  window.addEventListener('error', onErrorEvent);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onErrorEvent);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}

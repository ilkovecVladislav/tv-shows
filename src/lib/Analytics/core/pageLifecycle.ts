/**
 * Сообщает, когда страница уходит из поля зрения: скрылась вкладка или
 * страница выгружается. После скрытия вкладка может вернуться — визит
 * продолжается; выгрузка (isFinal) завершает визит, кроме случая, когда
 * браузер держит страницу в кеше, чтобы показать её снова (bfcache).
 * Возвращённая функция снимает подписки.
 */
export function subscribePageHide(onHide: (isFinal: boolean) => void): () => void {
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') onHide(false);
  };
  const onPageHide = (event: PageTransitionEvent) => onHide(!event.persisted);

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', onPageHide);
  };
}

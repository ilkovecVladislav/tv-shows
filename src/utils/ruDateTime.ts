// в локальном времени администратора: события хранятся как моменты времени (мс от эпохи)
const dateTime = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const clock = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });

/** «7 декабря, 14:32» — дата и время в локальном поясе. */
export function formatRuDateTime(timestamp: number): string {
  return dateTime.format(timestamp);
}

/** «14:32:05» — только время. */
export function formatRuTime(timestamp: number): string {
  return time.format(timestamp);
}

/** «14:32» — часы и минуты без секунд. */
export function formatRuClock(timestamp: number): string {
  return clock.format(timestamp);
}

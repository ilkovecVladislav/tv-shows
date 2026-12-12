const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;

/** Длительность на русском: «45 с», «4 мин 12 с», «1 ч 5 мин». */
export function formatDurationRu(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  if (totalSeconds < SECONDS_PER_MINUTE) return `${totalSeconds} с`;

  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  if (minutes < MINUTES_PER_HOUR) return seconds === 0 ? `${minutes} мин` : `${minutes} мин ${seconds} с`;

  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const restMinutes = minutes % MINUTES_PER_HOUR;
  return restMinutes === 0 ? `${hours} ч` : `${hours} ч ${restMinutes} мин`;
}

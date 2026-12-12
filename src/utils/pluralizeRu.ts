/**
 * Склонение русского слова по числу силами Intl.PluralRules:
 * 1 событие, 2 события, 5 событий. Возвращает число вместе со словом.
 */
const pluralRules = new Intl.PluralRules('ru-RU');

export function pluralizeRu(count: number, forms: readonly [one: string, few: string, many: string]): string {
  const form = pluralRules.select(count);
  const index = form === 'one' ? 0 : form === 'few' ? 1 : 2;
  return `${count} ${forms[index]}`;
}

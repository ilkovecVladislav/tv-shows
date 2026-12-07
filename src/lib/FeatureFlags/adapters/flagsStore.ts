import { openFlagsStream } from '../core/openFlagsStream';
import { DEFAULT_FEATURE_FLAGS } from '../types';
import type { FeatureFlags } from '../types';
import { parseFlags } from './normalizeFlags';

let flags: FeatureFlags = DEFAULT_FEATURE_FLAGS;
const listeners = new Set<() => void>();

/** Открывает поток значений с сервера; возвращённая функция закрывает поток. */
export function connectFlags(): () => void {
  return openFlagsStream((data) => {
    const next = parseFlags(data);
    if (next === null) {
      console.error('Сервер прислал неожиданный формат фича-флагов'); // карточки остаются с прошлыми значениями
      return;
    }

    flags = next;
    for (const listener of listeners) listener();
  });
}

/** Подписка на изменения значений; отписка — возвращённой функцией. */
export function subscribeFlags(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Текущие значения: дефолтные, пока сервер не прислал свои. */
export function getFlags(): FeatureFlags {
  return flags;
}

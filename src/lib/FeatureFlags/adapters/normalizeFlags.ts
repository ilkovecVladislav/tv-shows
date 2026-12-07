import { isRecord } from '../../../utils/json';
import { DEFAULT_FEATURE_FLAGS } from '../types';
import type { FeatureFlags } from '../types';

/**
 * Текст сообщения потока → значения флагов. Сервер — внешняя граница: не JSON
 * или объект без булева значения каждого известного флага даёт null; лишние
 * поля игнорируются.
 */
export function parseFlags(data: string): FeatureFlags | null {
  let raw: unknown;
  try {
    raw = JSON.parse(data);
  } catch {
    return null;
  }

  return isRecord(raw) && hasAllFlags(raw) ? raw : null;
}

function hasAllFlags(raw: Record<string, unknown>): raw is FeatureFlags {
  return Object.keys(DEFAULT_FEATURE_FLAGS).every((name) => typeof raw[name] === 'boolean');
}

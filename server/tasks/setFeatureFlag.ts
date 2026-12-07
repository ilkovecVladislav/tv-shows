import { featureFlags } from '../store.ts';
import type { FeatureFlagName, FeatureFlags } from '../types.ts';
import { listFeatureFlags } from './listFeatureFlags.ts';

const listeners = new Set<(flags: FeatureFlags) => void>();

/**
 * Меняет значение флага и рассылает подписчикам новое состояние целиком.
 * Возвращает false, если флага с таким именем нет.
 */
export function setFeatureFlag(name: string, value: boolean): boolean {
  if (!isFeatureFlagName(name)) return false;

  featureFlags[name] = value;
  const flags = listFeatureFlags();
  for (const listener of listeners) listener(flags);
  return true;
}

/** Подписка на изменения: колбэк получает новое состояние после каждого изменения. */
export function subscribeFeatureFlags(listener: (flags: FeatureFlags) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isFeatureFlagName(name: string): name is FeatureFlagName {
  return Object.hasOwn(featureFlags, name);
}

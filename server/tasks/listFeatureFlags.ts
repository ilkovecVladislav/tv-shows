import { featureFlags } from '../store.ts';
import type { FeatureFlags } from '../types.ts';

/** Текущие значения фича-флагов; копия — чтобы вызывающий код не менял стор. */
export function listFeatureFlags(): FeatureFlags {
  return { ...featureFlags };
}

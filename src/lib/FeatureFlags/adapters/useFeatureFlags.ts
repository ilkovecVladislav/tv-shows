import { useSyncExternalStore } from 'react';
import type { FeatureFlags } from '../types';
import { getFlags, subscribeFlags } from './flagsStore';

/** Значения фича-флагов; обновляются без перезагрузки, когда их меняют на сервере. */
export function useFeatureFlags(): FeatureFlags {
  return useSyncExternalStore(subscribeFlags, getFlags);
}

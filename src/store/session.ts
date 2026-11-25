import { create } from 'zustand';
import type { User } from '../types/user';

/** Текущий пользователь; null — гость. */
export const useSessionStore = create<{ user: User | null }>(() => ({ user: null }));

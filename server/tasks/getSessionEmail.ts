import { sessions } from '../store.ts';

/** Email владельца сессии или null, если сессии нет. */
export function getSessionEmail(token: string | undefined): string | null {
  if (token === undefined) return null;
  return sessions[token] ?? null;
}

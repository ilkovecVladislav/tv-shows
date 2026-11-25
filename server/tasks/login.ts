import { randomUUID } from 'node:crypto';
import { sessions } from '../store.ts';

/** Создаёт сессию для email и возвращает токен для сессионной cookie. */
export function login(email: string): string {
  const token = randomUUID();
  sessions[token] = email;
  return token;
}

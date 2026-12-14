import { adminEmails } from '../store.ts';

/** Администратор — вошедший под email из ADMIN_EMAILS; только он читает аналитику. */
export function isAdmin(email: string): boolean {
  return adminEmails.has(email);
}

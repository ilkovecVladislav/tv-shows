import { sessions } from '../store.ts';

export function logout(token: string | undefined): void {
  if (token !== undefined) delete sessions[token];
}

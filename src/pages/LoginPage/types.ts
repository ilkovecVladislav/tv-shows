import type { ChangeEvent, FormEvent } from 'react';

export type LoginPageViewModel = {
  inputId: string;
  email: string;
  /** то же правило, что и на сервере — браузер проверяет формат до отправки */
  emailPattern: string;
  isLoading: boolean;
  error: string | null;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

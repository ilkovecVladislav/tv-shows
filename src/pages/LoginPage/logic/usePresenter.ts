import { useId, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { trackEvent } from '../../../lib/Analytics';
import type { LoginPageViewModel } from '../types';
import { login } from './tasks/login';

const EMAIL_PATTERN = '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$';

export function usePresenter(): LoginPageViewModel {
  const navigate = useNavigate();
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // нативный сабмит формы: Enter входит сразу
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    trackEvent('login_submit', { email });
    setIsLoading(true);
    setError(null);
    try {
      await login(email);
      trackEvent('login_success', { email });
      navigate('/');
    } catch {
      setError('Не удалось войти. Проверьте подключение к сети.');
      trackEvent('request_failed', { source: 'login' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);

  return {
    inputId,
    email,
    emailPattern: EMAIL_PATTERN,
    isLoading,
    error,
    handleSubmit,
    handleChange,
  };
}

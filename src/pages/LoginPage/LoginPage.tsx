import * as stylex from '@stylexjs/stylex';
import { styles } from './stylex';
import { usePresenter } from './logic/usePresenter';

function LoginPage() {
  const presenter = usePresenter();

  return (
    <main {...stylex.props(styles.page)}>
      <h1 {...stylex.props(styles.title)}>Вход</h1>
      <p {...stylex.props(styles.subtitle)}>Введите email — пароль не нужен</p>

      <form onSubmit={presenter.handleSubmit} {...stylex.props(styles.form)}>
        <label htmlFor={presenter.inputId} {...stylex.props(styles.label)}>
          Email
        </label>
        <input
          id={presenter.inputId}
          type="email"
          name="email"
          autoComplete="username"
          required
          pattern={presenter.emailPattern}
          title="Например, name@example.com"
          spellCheck={false}
          enterKeyHint="done"
          value={presenter.email}
          onChange={presenter.handleChange}
          {...stylex.props(styles.input)}
        />
        <button type="submit" disabled={presenter.isLoading} {...stylex.props(styles.submit)}>
          {presenter.isLoading ? 'Входим…' : 'Войти'}
        </button>
      </form>

      {presenter.error !== null && (
        <p role="alert" {...stylex.props(styles.error)}>{presenter.error}</p>
      )}
    </main>
  );
}

export default LoginPage;

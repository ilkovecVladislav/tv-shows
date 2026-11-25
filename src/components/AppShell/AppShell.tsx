import * as stylex from '@stylexjs/stylex';
import { Link, Outlet } from 'react-router';
import { styles } from './stylex';
import { usePresenter } from './logic/usePresenter';

function AppShell() {
  const presenter = usePresenter();
  const { pathname } = presenter;

  if (!presenter.isReady) {
    return <p role="status" {...stylex.props(styles.loading)}>Загрузка…</p>;
  }

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.container)}>
        <header {...stylex.props(styles.bar)}>
          <nav aria-label="Основная навигация" {...stylex.props(styles.nav)}>
            <Link
              to="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              {...stylex.props(styles.link, pathname === '/' && styles.linkActive)}
            >
              Поиск
            </Link>
            <Link
              to="/favorites"
              aria-current={pathname === '/favorites' ? 'page' : undefined}
              {...stylex.props(styles.link, pathname === '/favorites' && styles.linkActive)}
            >
              Избранное
            </Link>
          </nav>

          {presenter.user !== null ? (
            <div {...stylex.props(styles.user)}>
              <span {...stylex.props(styles.email)}>{presenter.user.email}</span>
              <button
                type="button"
                disabled={presenter.isLoggingOut}
                onClick={presenter.onLogout}
                {...stylex.props(styles.button)}
              >
                {presenter.isLoggingOut ? 'Выходим…' : 'Выйти'}
              </button>
            </div>
          ) : (
            <Link to="/login" {...stylex.props(styles.button)}>
              Войти
            </Link>
          )}
        </header>

        {presenter.logoutError !== null && (
          <p role="alert" {...stylex.props(styles.logoutError)}>{presenter.logoutError}</p>
        )}

        <Outlet />
      </div>
    </div>
  );
}

export default AppShell;

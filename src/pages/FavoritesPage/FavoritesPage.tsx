import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';
import ShowList from '../../components/ShowList';
import { styles } from './stylex';
import { usePresenter } from './logic/usePresenter';

function FavoritesPage() {
  const presenter = usePresenter();
  const { state } = presenter;

  return (
    <main {...stylex.props(styles.page)}>
      <h1 {...stylex.props(styles.title)}>Избранное</h1>

      {state.kind === 'guest' && (
        <p role="status" {...stylex.props(styles.hint)}>
          Войдите, чтобы сохранять сериалы в избранное.{' '}
          <Link to="/login" onClick={presenter.onLoginClick} {...stylex.props(styles.link)}>Войти</Link>
        </p>
      )}

      {state.kind === 'loading' && (
        <p role="status" {...stylex.props(styles.hint)}>
          <progress aria-label="Загрузка избранного" />
        </p>
      )}

      {state.kind === 'error' && (
        <div role="status" {...stylex.props(styles.stateBlock)}>
          <p {...stylex.props(styles.hint)}>
            Не удалось загрузить избранное. Проверьте подключение к сети.
          </p>
          <button type="button" onClick={presenter.onRetry} {...stylex.props(styles.retryButton)}>
            Повторить
          </button>
        </div>
      )}

      {state.kind === 'empty' && (
        <p role="status" {...stylex.props(styles.hint)}>
          Пока ничего не добавлено.{' '}
          <Link to="/" onClick={presenter.onFindShowClick} {...stylex.props(styles.link)}>Найти сериал</Link>
        </p>
      )}

      {state.kind === 'list' && <ShowList shows={state.shows} />}
    </main>
  );
}

export default FavoritesPage;

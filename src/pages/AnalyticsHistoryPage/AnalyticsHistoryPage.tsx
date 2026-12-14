import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';
import CategoryFilter from './CategoryFilter';
import VisitTimeline from './VisitTimeline';
import { styles } from './stylex';
import { usePresenter } from './logic/usePresenter';

function AnalyticsHistoryPage() {
  const presenter = usePresenter();
  const { state } = presenter;

  return (
    <main {...stylex.props(styles.page)}>
      <Link to="/analytics" {...stylex.props(styles.backLink)}>← Аналитика</Link>
      <h1 {...stylex.props(styles.title)}>
        {state.kind === 'ready' ? state.title : 'История действий'}
      </h1>

      {state.kind === 'guest' && (
        <p role="status" {...stylex.props(styles.hint)}>
          Раздел доступен администраторам.{' '}
          <Link to="/login" {...stylex.props(styles.link)}>Войти</Link>
        </p>
      )}

      {state.kind === 'forbidden' && (
        <p role="status" {...stylex.props(styles.hint)}>
          Раздел доступен только администраторам.
        </p>
      )}

      {state.kind === 'loading' && (
        <p role="status" {...stylex.props(styles.hint)}>
          <progress aria-label="Загрузка истории" />
        </p>
      )}

      {state.kind === 'error' && (
        <div role="status" {...stylex.props(styles.stateBlock)}>
          <p {...stylex.props(styles.hint)}>
            Не удалось загрузить историю. Проверьте подключение к сети.
          </p>
          <button type="button" onClick={presenter.onRetry} {...stylex.props(styles.retryButton)}>
            Повторить
          </button>
        </div>
      )}

      {state.kind === 'empty' && (
        <p role="status" {...stylex.props(styles.hint)}>
          У этого пользователя пока нет действий.
        </p>
      )}

      {state.kind === 'ready' && (
        <>
          {state.note !== null && <p {...stylex.props(styles.note)}>{state.note}</p>}

          <CategoryFilter items={presenter.filters} active={presenter.activeFilter} onSelect={presenter.onFilterChange} />

          {state.visits.length === 0 ? (
            <p role="status" {...stylex.props(styles.hint)}>
              В этой категории действий нет.
            </p>
          ) : (
            <VisitTimeline visits={state.visits} />
          )}
        </>
      )}
    </main>
  );
}

export default AnalyticsHistoryPage;

import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';
import { styles } from './stylex';
import { usePresenter } from './logic/usePresenter';

function AnalyticsPage() {
  const presenter = usePresenter();
  const { state } = presenter;

  return (
    <main {...stylex.props(styles.page)}>
      <h1 {...stylex.props(styles.title)}>Аналитика</h1>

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
          <progress aria-label="Загрузка аналитики" />
        </p>
      )}

      {state.kind === 'error' && (
        <div role="status" {...stylex.props(styles.stateBlock)}>
          <p {...stylex.props(styles.hint)}>
            Не удалось загрузить аналитику. Проверьте подключение к сети.
          </p>
          <button type="button" onClick={presenter.onRetry} {...stylex.props(styles.retryButton)}>
            Повторить
          </button>
        </div>
      )}

      {state.kind === 'empty' && (
        <p role="status" {...stylex.props(styles.hint)}>
          Пока не собрано ни одного события. Пользуйтесь сайтом — действия появятся здесь.
        </p>
      )}

      {state.kind === 'ready' && (
        <>
          <p {...stylex.props(styles.summary)}>{state.summary}</p>

          <div {...stylex.props(styles.grid)}>
            {state.anonymous !== null && (
              <section {...stylex.props(styles.card)}>
                <h2 {...stylex.props(styles.cardTitle)}>Анонимные пользователи</h2>
                <p {...stylex.props(styles.cardMeta)}>
                  {state.anonymous.activity} · последнее действие: {state.anonymous.lastSeenAt}
                </p>
                <Link to={state.anonymous.historyPath} {...stylex.props(styles.cardLink)}>
                  История действий →
                </Link>
              </section>
            )}

            <section {...stylex.props(styles.card)}>
              <h2 {...stylex.props(styles.cardTitle)}>Популярные действия</h2>
              <ul {...stylex.props(styles.actionList)}>
                {state.topActions.map((action) => (
                  <li key={action.label} {...stylex.props(styles.actionRow)}>
                    <span>{action.label}</span>
                    <span {...stylex.props(styles.actionCount)}>{action.count}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section>
            <h2 {...stylex.props(styles.usersTitle)}>Пользователи</h2>
            <ul {...stylex.props(styles.userList)}>
              {state.users.map((row) => (
                <li key={row.email}>
                  <Link to={row.historyPath} {...stylex.props(styles.userRow)}>
                    <span {...stylex.props(styles.userEmail)}>{row.email}</span>
                    <span {...stylex.props(styles.userMeta)}>
                      {row.activity} · последнее действие: {row.lastSeenAt}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}

export default AnalyticsPage;

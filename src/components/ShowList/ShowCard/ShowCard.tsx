import * as stylex from '@stylexjs/stylex';
import { posterGradients, styles } from './stylex';
import type { ShowCardProps } from './types';
import { usePresenter } from './logic/usePresenter';

function ShowCard(props: ShowCardProps) {
  const presenter = usePresenter(props);
  const { show } = presenter;

  return (
    <article {...stylex.props(styles.card)}>
      {show.image !== null ? (
        <img
          src={show.image}
          alt={show.name}
          width={210}
          height={295}
          loading="lazy"
          decoding="async"
          {...stylex.props(styles.poster)}
        />
      ) : (
        <div aria-hidden="true" {...stylex.props(styles.posterFallback, posterGradients[presenter.variant])}>
          {presenter.initials}
        </div>
      )}

      <button
        type="button"
        aria-label="В избранное"
        aria-pressed={presenter.isFavorite}
        title={presenter.canFavorite ? undefined : 'Войдите, чтобы добавлять в избранное'}
        disabled={!presenter.canFavorite || presenter.isFavoritePending}
        onClick={presenter.onToggleFavorite}
        {...stylex.props(styles.favorite, presenter.isFavorite && styles.favoriteActive)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width={18}
          height={18}
          fill={presenter.isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>

      <div {...stylex.props(styles.body)}>
        <h3 {...stylex.props(styles.name)}>{show.name}</h3>
        <p {...stylex.props(styles.meta)}>
          <span>{presenter.year}</span>
          {presenter.rating !== null && (
            <span {...stylex.props(styles.rating)}>★ {presenter.rating}</span>
          )}
        </p>
        {presenter.genres !== '' && <p {...stylex.props(styles.genres)}>{presenter.genres}</p>}
        {presenter.summary !== null && (
          <p {...stylex.props(styles.summary)}>{presenter.summary}</p>
        )}
        {presenter.favoriteError !== null && (
          <p role="alert" {...stylex.props(styles.favoriteError)}>{presenter.favoriteError}</p>
        )}
      </div>
    </article>
  );
}

export default ShowCard;

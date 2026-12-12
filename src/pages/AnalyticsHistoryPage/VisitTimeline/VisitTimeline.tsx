import * as stylex from '@stylexjs/stylex';
import { styles } from './stylex';
import type { VisitTimelineProps } from './types';

function VisitTimeline({ visits }: VisitTimelineProps) {
  if (visits.length === 0) return null;

  return (
    <div {...stylex.props(styles.timeline)}>
      {visits.map((visit, index) => (
        <section key={visit.id} {...stylex.props(styles.visit)}>
          <h3 {...stylex.props(styles.visitTitle)}>
            Визит {visits.length - index} · {visit.title}
          </h3>
          <p {...stylex.props(styles.visitMeta)}>{visit.meta}</p>

          <ol {...stylex.props(styles.eventList)}>
            {visit.events.map((event, eventIndex) => (
              <li key={eventIndex} {...stylex.props(styles.eventRow)}>
                <time {...stylex.props(styles.eventTime)}>{event.time}</time>
                <span {...stylex.props(styles.eventDescription)}>{event.description}</span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default VisitTimeline;

import { analyticsEvents } from '../store.ts';
import type { AnalyticsActor, AnalyticsEvent, AnalyticsOverview } from '../types.ts';

interface ActorAccumulator {
  email: string | null;
  eventCount: number;
  visits: Set<string>;
  firstEventAt: number;
  lastEventAt: number;
}

/**
 * Сводка по всем событиям: сколько раз происходило каждое действие и что
 * успел сделать каждый пользователь. Гости собраны в одну общую группу.
 */
export function listAnalyticsOverview(): AnalyticsOverview {
  const eventsByName: Record<string, number> = {};
  const users = new Map<string, ActorAccumulator>();
  let anonymous: ActorAccumulator | undefined;

  for (const event of analyticsEvents) {
    eventsByName[event.name] = (eventsByName[event.name] ?? 0) + 1;
    if (event.email === null) anonymous = addEvent(anonymous, event, null);
    else users.set(event.email, addEvent(users.get(event.email), event, event.email));
  }

  const actors = [...users.values(), ...(anonymous === undefined ? [] : [anonymous])].map(toActor);
  actors.sort((first, second) => second.lastEventAt - first.lastEventAt);

  return {
    summary: { eventCount: analyticsEvents.length, eventsByName },
    users: actors.filter((actor) => actor.email !== null),
    anonymous: actors.find((actor) => actor.email === null) ?? null,
  };
}

/** Добавляет событие в счётчики действующего лица; при первом событии создаёт его. */
function addEvent(
  actor: ActorAccumulator | undefined,
  event: AnalyticsEvent,
  email: string | null,
): ActorAccumulator {
  const next = actor ?? { email, eventCount: 0, visits: new Set(), firstEventAt: event.timestamp, lastEventAt: event.timestamp };
  next.eventCount += 1;
  next.visits.add(event.sessionId);
  next.firstEventAt = Math.min(next.firstEventAt, event.timestamp);
  next.lastEventAt = Math.max(next.lastEventAt, event.timestamp);
  return next;
}

function toActor(actor: ActorAccumulator): AnalyticsActor {
  return {
    email: actor.email,
    eventCount: actor.eventCount,
    visitCount: actor.visits.size,
    firstEventAt: actor.firstEventAt,
    lastEventAt: actor.lastEventAt,
  };
}

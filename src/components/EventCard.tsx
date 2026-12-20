import { Link, useNavigate } from 'react-router-dom';
import type { Event } from '../types/index';
import { isEventPast, formatTimeZoneAbbreviation } from '../lib/dates';
import { DateBlock } from './DateBlock';
import { BookmarkIcon, ArrowRightIcon } from './Icons';
import './EventCard.css';

type Tint = 'mint' | 'peach' | 'blush' | 'lemon';

const CATEGORY_TONE: Record<string, Tint> = {
  hackathon: 'lemon',
  competition: 'blush',
  design: 'peach',
  tech_talk: 'mint',
  meetup: 'mint',
  workshop: 'peach',
};

export interface EventCardProps {
  event: Event;
  saved: boolean;
  onToggleSave: () => void;
  ended?: boolean;
  tzDiffers?: boolean;
  userTimeZone?: string;
}

export function EventCard({
  event,
  saved,
  onToggleSave,
  ended: passedEnded,
  tzDiffers = false,
  userTimeZone,
}: EventCardProps) {
  const navigate = useNavigate();
  const ended = passedEnded ?? isEventPast(event);
  const userTz = userTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeStr = new Date(event.startsAt).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: userTz,
  });
  const tone: Tint = ended ? 'blush' : (CATEGORY_TONE[event.category] ?? 'mint');

  return (
    <article
      className={`event-card${ended ? ' event-card--ended' : ''}${saved ? ' event-card--saved' : ''}`}
      data-testid="event-card"
      data-status={event.status}
    >
      <div className="event-card__media">
        <div className="event-card__pills">
          <span className="event-card__pill event-card__pill--filled">{event.category.replace(/_/g, ' ')}</span>
          <span className="event-card__pill">{event.format.replace(/_/g, ' ')}</span>
        </div>

        <DateBlock startsAt={event.startsAt} tone={tone} />
      </div>

      <button
        type="button"
        className={`save-button${saved ? ' is-saved' : ''}`}
        onClick={onToggleSave}
        disabled={ended}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${event.title} from saved` : `Save ${event.title}`}
      >
        <span className="save-button__icon" aria-hidden="true">
          <BookmarkIcon size={18} fill="currentColor" />
        </span>
      </button>

      <div className="event-card__content">
        <h3 className="event-card__title" dir={event.titleDir === 'rtl' ? 'rtl' : undefined}>
          <Link to={`/events/${event.id}`} className="event-card__link">
            {event.title}
          </Link>
        </h3>

        <p className="event-card__meta">
          <span>{timeStr}</span>
          {tzDiffers && (
            <span className="event-card__meta-tz">
              {' · '}{formatTimeZoneAbbreviation(event.timeZone)}
            </span>
          )}
          <span aria-hidden="true"> · </span>
          <span>{event.organizerName ?? 'Organizer'}</span>
        </p>

        <hr className="event-card__divider" />

        <div className="event-card__tags" aria-label="Tags">
          <span className="event-card__tag">{event.format.replace(/_/g, ' ')}</span>
          {event.city ? <span className="event-card__tag">{event.city}</span> : null}
          {ended ? <span className="event-card__tag event-card__tag--muted">Ended</span> : null}
        </div>

        <div className="event-card__footer">
          <button
            type="button"
            className="view-details-button"
            onClick={() => navigate(`/events/${event.id}`)}
          >
            <span>View details</span>
            <ArrowRightIcon size={16} fill="currentColor" />
          </button>
        </div>
      </div>
    </article>
  );
}

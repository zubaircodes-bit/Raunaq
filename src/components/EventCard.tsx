import { Link, useNavigate } from 'react-router-dom';
import type { Event } from '../types/index';
import { isEventPast, formatTimeZoneAbbreviation } from '../lib/dates';
import { DateBlock } from './DateBlock';
import { ArrowRightIcon } from './Icons';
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
  const cityLabel = event.city ?? 'Online';
  const categoryLabel = event.category.replace(/_/g, ' ');
  const formatLabel = event.format.replace(/_/g, ' ');

  return (
    <article
      className={`event-card${ended ? ' event-card--ended' : ''}${saved ? ' event-card--saved' : ''}`}
      data-testid="event-card"
      data-status={event.status}
    >
      <header className="event-card__media" role="img" aria-label="Event photo placeholder">
        <div className="event-card__media-placeholder" aria-hidden="true">
          <div className="event-card__media-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
              <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-9Z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M8.25 10.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" fill="currentColor"/>
              <path d="M6 16l3.2-3.2a1 1 0 0 1 1.42 0L12 14.17l1.38-1.38a1 1 0 0 1 1.42 0L18 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <div className="event-card__pills">
          <span className="pill pill--filled">{categoryLabel}</span>
          <span className="pill pill--outlined">{formatLabel}</span>
        </div>

        <div className="event-card__date-wrap">
          <DateBlock startsAt={event.startsAt} tone={tone} />
        </div>
      </header>

      <button
        type="button"
        className={`event-card__bookmark${saved ? ' is-saved' : ''}`}
        onClick={onToggleSave}
        disabled={ended}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${event.title} from saved` : `Save ${event.title}`}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="M7 4.75H17C17.69 4.75 18.25 5.31 18.25 6V19.25L12 15.25L5.75 19.25V6C5.75 5.31 6.31 4.75 7 4.75Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <div className="event-card__body">
        <h3 className="event-card__title" dir={event.titleDir === 'rtl' ? 'rtl' : undefined}>
          <Link to={`/events/${event.id}`} className="event-card__title-link">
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
          <span className="pill pill--filled">{categoryLabel}</span>
          <span className="pill pill--outlined">{formatLabel}</span>
          <span className="pill pill--outlined">{cityLabel}</span>
          {ended ? <span className="pill pill--outlined">Ended</span> : null}
        </div>

        <div className="event-card__footer">
          <button
            type="button"
            className="event-card__link"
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

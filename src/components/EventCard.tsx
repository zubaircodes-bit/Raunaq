import { Link, useNavigate } from 'react-router-dom';
import type { Event } from '../types/index';
import { isEventPast, formatTimeZoneAbbreviation } from '../lib/dates';
import { Chip } from './Chip';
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
      <div className="event-card__top">
        <div className="event-card__pills">
          <Chip label={event.category.replace(/_/g, ' ')} tone="ink" />
          <Chip label={event.format.replace(/_/g, ' ')} />
          <Chip label={event.city ?? 'Online'} tone="lemon" />
          {ended ? <Chip label="Ended" tone="blush" /> : null}
          {event.status === 'pending' ? <Chip label="Pending" tone="peach" /> : null}
          {event.status === 'rejected' ? <Chip label="Rejected" tone="blush" /> : null}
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
            <BookmarkIcon size={14} fill="currentColor" />
          </span>
        </button>
      </div>

      <div className="event-card__main">
        <DateBlock startsAt={event.startsAt} tone={tone} />
        <div className="event-card__info">
          <h3 className="event-card__title" dir={event.titleDir === 'rtl' ? 'rtl' : undefined}>
            <Link to={`/events/${event.id}`} className="event-card__link">
              {event.title}
            </Link>
          </h3>
          <p className="event-card__meta">
            <span>{timeStr}</span>
            {tzDiffers && (
              <span className="event-card__meta-tz">
                &middot; {formatTimeZoneAbbreviation(event.timeZone)}
              </span>
            )}
            <span aria-hidden="true">&middot;</span>
            <span>{event.organizerName ?? 'Organizer'}</span>
          </p>
          <button
            type="button"
            className="view-details-button"
            onClick={() => navigate(`/events/${event.id}`)}
          >
            View details
            <ArrowRightIcon size={14} fill="currentColor" />
          </button>
        </div>
      </div>
    </article>
  );
}

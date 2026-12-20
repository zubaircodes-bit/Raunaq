import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Event } from '../types/index';
import { isEventPast, formatTimeZoneAbbreviation } from '../lib/dates';
import { getTextDirection, getLangAttr } from '../lib/i18n';
import { buildTags } from '../lib/tags';
import { ArrowRightIcon } from './Icons';
import './EventCard.css';

const PLACEHOLDER_FILES = ['/placeholders/event-placeholder.jpg', '/placeholders/event-placeholder.webp'];

function stablePlaceholderIndex(id: string, count: number): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % count;
}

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
  const startDate = new Date(event.startsAt);
  const day = startDate.toLocaleDateString('en-GB', { day: '2-digit' });
  const month = startDate.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase();
  const year = startDate.getFullYear().toString();
  const cityOrFormat = event.city?.trim() ?? event.format.replace(/_/g, ' ').toUpperCase();

  const organizerName = event.organizerName?.trim() || '';
  const avatarInitial = organizerName ? organizerName[0].toUpperCase() : '?';

  const hasBanner = Boolean(event.bannerUrl && event.bannerUrl.trim());
  const bannerSrc = hasBanner ? event.bannerUrl!.trim() : '';
  const placeholderSrc = PLACEHOLDER_FILES[stablePlaceholderIndex(event.id, PLACEHOLDER_FILES.length)];
  const [bannerFailed, setBannerFailed] = useState(false);
  const [placeholderFailed, setPlaceholderFailed] = useState(false);

  const titleDir = getTextDirection(event.title, event.titleDir);
  const titleLang = getLangAttr(event.title, event.titleDir);

  const showBannerImage = hasBanner && !bannerFailed;
  const showPlaceholder = !showBannerImage && !placeholderFailed;
  const imageAlt = showBannerImage ? `${event.title} banner` : '';
  const tags = buildTags(event, ended);

  return (
    <article
      className={`event-card${ended ? ' event-card--ended' : ''}${saved ? ' event-card--saved' : ''}`}
      data-testid="event-card"
      data-status={event.status}
    >
      <div className="event-card__banner">
        {showBannerImage && (
          <img
            className="event-card__banner-image"
            src={bannerSrc}
            alt={imageAlt}
            loading="lazy"
            decoding="async"
            onError={() => setBannerFailed(true)}
          />
        )}
        {showPlaceholder && (
          <img
            className="event-card__banner-image"
            src={placeholderSrc}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setPlaceholderFailed(true)}
          />
        )}
        <div className="event-card__avatar">{avatarInitial}</div>
      </div>

      <div className="event-card__body">
        <h3 className="event-card__title" dir={titleDir} lang={titleLang}>
          <Link to={`/events/${event.id}`} className="event-card__title-link">
            {event.title}
          </Link>
        </h3>
        {organizerName && (
          <p className="event-card__handle">@{organizerName}</p>
        )}
        <div className="event-card__stats">
          <span className="event-card__stats-date"><b>{day}</b> {month}</span>
          <span className="event-card__stats-sep" aria-hidden="true">·</span>
          <span className="event-card__stats-year">{year}</span>
          <span className="event-card__stats-sep" aria-hidden="true">·</span>
          <span className="event-card__stats-time">{timeStr}</span>
          {tzDiffers ? (
            <>
              <span className="event-card__stats-sep" aria-hidden="true">·</span>
              <span className="event-card__stats-time">{formatTimeZoneAbbreviation(event.timeZone)}</span>
            </>
          ) : null}
          <span className="event-card__stats-sep" aria-hidden="true">·</span>
          <span className="event-card__stats-city">{cityOrFormat}</span>
        </div>
        <div className="event-card__tags" aria-label="Event tags">
          {tags.map((tag) => (
            <span
              key={tag.label}
              className={`event-card__tag${tag.filled ? ' event-card__tag--filled' : ''}`}
            >
              {tag.label}
            </span>
          ))}
        </div>
        <div className="event-card__link-row">
          <button
            type="button"
            className="event-card__link"
            onClick={() => navigate(`/events/${event.id}`)}
          >
            <ArrowRightIcon size={16} fill="currentColor" />
            <span>View details</span>
          </button>
        </div>
        <button
          type="button"
          className={`event-card__follow${saved ? ' event-card__follow--saved' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleSave();
          }}
          disabled={ended}
          aria-pressed={saved}
          aria-label={saved ? 'Remove bookmark' : 'Bookmark event'}
          title={saved ? 'Remove bookmark' : 'Bookmark event'}
        >
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  );
}

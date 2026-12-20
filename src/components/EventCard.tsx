import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Event } from '../types/index';
import { isEventPast, formatTimeZoneAbbreviation } from '../lib/dates';
import { getTextDirection, getLangAttr } from '../lib/i18n';
import { ArrowRightIcon } from './Icons';
import './EventCard.css';

const FALLBACK_IMAGE = '/placeholders/event-placeholder.jpg';

type TagVariant = 'filled' | 'outlined';
type Tag = { label: string; variant: TagVariant };

function normalizeTag(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function buildTags(items: Array<{ label: string; variant: TagVariant }>): Tag[] {
  const seen = new Set<string>();
  const out: Tag[] = [];
  for (const item of items) {
    const label = item.label.trim().replace(/\s+/g, ' ');
    const key = normalizeTag(label);
    if (!label || !key || seen.has(key)) continue;
    seen.add(key);
    out.push({ label, variant: item.variant });
  }
  return out;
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
  const categoryLabel = event.category.replace(/_/g, ' ');
  const formatLabel = event.format.replace(/_/g, ' ');

  // Single source for tags (deduped, normalized): category first, format/mode second, city when present, then Ended.
  // (ONLINE comes from event.format only.)
  const tags = buildTags([
    { label: categoryLabel, variant: 'filled' },
    { label: formatLabel, variant: 'outlined' },
    ...(event.city ? [{ label: event.city, variant: 'outlined' as const }] : []),
    ...(ended ? [{ label: 'Ended', variant: 'outlined' as const }] : []),
  ]);

  const startDate = new Date(event.startsAt);
  const dateStr = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: userTz,
  })
    .format(startDate)
    .toUpperCase();
  // Display label shown in the meta line: organizer when present, otherwise city.
  // (Format/mode is shown in tags, so ONLINE is not duplicated.)
  const locationLabel = event.organizerName?.trim() || event.city?.trim() || '';

  const bannerSrc = event.bannerUrl && event.bannerUrl.trim() ? event.bannerUrl.trim() : FALLBACK_IMAGE;
  const [imgSrc, setImgSrc] = useState(bannerSrc);
  const titleDir = getTextDirection(event.title, event.titleDir);
  const titleLang = getLangAttr(event.title, event.titleDir);
  const imageAlt = imgSrc === FALLBACK_IMAGE ? '' : `${event.title} banner`;

  return (
    <article
      className={`event-card${ended ? ' event-card--ended' : ''}${saved ? ' event-card--saved' : ''}`}
      data-testid="event-card"
      data-status={event.status}
    >
      <header className="event-card__media">
        <img
          className="event-card__image"
          src={imgSrc}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          onError={() => {
            if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
          }}
        />

        <button
          type="button"
          className={`event-card__bookmark${saved ? ' is-saved' : ''}`}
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
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
            <path d="M7 4.75H17C17.69 4.75 18.25 5.31 18.25 6V19.25L12 15.25L5.75 19.25V6C5.75 5.31 6.31 4.75 7 4.75Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </header>

      <div className="event-card__body">
        <h3 className="event-card__title" dir={titleDir} lang={titleLang}>
          <Link to={`/events/${event.id}`} className="event-card__title-link">
            {event.title}
          </Link>
        </h3>

        <p className="event-card__meta" aria-label="Event date, time, and location">
          <span className="event-card__meta-date">{dateStr}</span>
          <span className="event-card__meta-sep" aria-hidden="true"> · </span>
          <span className="event-card__meta-time">
            {timeStr}
            {tzDiffers ? ` · ${formatTimeZoneAbbreviation(event.timeZone)}` : ''}
          </span>
          {locationLabel ? (
            <>
              <span className="event-card__meta-sep" aria-hidden="true"> · </span>
              <span className="event-card__meta-location">{locationLabel}</span>
            </>
          ) : null}
        </p>

        {tags.length > 0 && (
          <div className="event-card__tags" aria-label="Tags">
            {tags.map((tag) => (
              <span key={tag.label.toLowerCase()} className={`pill pill--${tag.variant}`}>
                {tag.label}
              </span>
            ))}
          </div>
        )}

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

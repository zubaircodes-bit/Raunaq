import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Event } from '../types/index';
import { isEventPast, formatTimeZoneAbbreviation } from '../lib/dates';
import { getTextDirection, getLangAttr } from '../lib/i18n';
import { DateBlock } from './DateBlock';
import { ArrowRightIcon } from './Icons';
import './EventCard.css';

const FALLBACK_IMAGE = '/placeholders/event-placeholder.jpg';

type Tint = 'mint' | 'peach' | 'blush' | 'lemon';

const CATEGORY_TONE: Record<string, Tint> = {
  hackathon: 'lemon',
  competition: 'blush',
  design: 'peach',
  tech_talk: 'mint',
  meetup: 'mint',
  workshop: 'peach',
};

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
  const tone: Tint = ended ? 'blush' : (CATEGORY_TONE[event.category] ?? 'mint');
  const categoryLabel = event.category.replace(/_/g, ' ');
  const formatLabel = event.format.replace(/_/g, ' ');

  // Single source for tags (deduped, normalized). Top image pills: category/type first, then mode/format.
  const topTags = buildTags([
    { label: categoryLabel, variant: 'filled' },
    { label: formatLabel, variant: 'outlined' },
  ]);
  // Bottom row: city only when present + Ended status only (no category/format duplication).
  const detailTags = buildTags([
    ...(event.city ? [{ label: event.city, variant: 'outlined' as const }] : []),
    ...(ended ? [{ label: 'Ended', variant: 'outlined' as const }] : []),
  ]);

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

        <div className="event-card__pills" aria-label="Event type">
          {topTags.map((tag) => (
            <span key={`top-${tag.label.toLowerCase()}`} className={`pill pill--${tag.variant}`}>
              {tag.label}
            </span>
          ))}
        </div>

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

        <div className="event-card__date-wrap">
          <DateBlock startsAt={event.startsAt} tone={tone} />
        </div>
      </header>

      <div className="event-card__body">
        <h3 className="event-card__title" dir={titleDir} lang={titleLang}>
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

        {detailTags.length > 0 && (
          <>
            <hr className="event-card__divider" />
            <div className="event-card__tags" aria-label="Tags">
              {detailTags.map((tag) => (
                <span key={`detail-${tag.label.toLowerCase()}`} className={`pill pill--${tag.variant}`}>
                  {tag.label}
                </span>
              ))}
            </div>
          </>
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

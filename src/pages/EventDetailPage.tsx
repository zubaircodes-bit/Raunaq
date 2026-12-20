import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon } from '../components/Icons';
import { EmptyState } from '../components/EmptyState';
import { fetchEventById, toggleSavedEvent, unsaveEvent, deleteEvent } from '../lib/api';
import { isEventEnded, formatTimeZoneAbbreviation } from '../lib/dates';
import { getTextDirection, getLangAttr } from '../lib/i18n';
import { buildTags } from '../lib/tags';
import { useAuth } from '../contexts/AuthContext';
import type { Event } from '../types';
import './EventDetail.css';

const FALLBACK_IMAGE = '/placeholders/event-placeholder.jpg';

function enumLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function EventDetailPage() {
  const { isAuthenticated, user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [saved, setSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = !!event && !!user?.id && user.id === event.createdBy;

  const handleDelete = async () => {
    if (!event) return;
    if (!window.confirm('Delete this event? This cannot be undone.')) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteEvent(event.id);
      navigate('/');
    } catch {
      setError('Failed to delete event');
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    if (!id) {
      setError('Event not found');
      setIsLoading(false);
      return;
    }
    fetchEventById(id)
      .then((ev) => {
        if (cancelled) return;
        if (!ev) {
          setError('Event not found');
        } else {
          setEvent(ev);
          setSaved(false);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load event');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const toggleSave = async () => {
    if (!event) return;
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    try {
      if (saved) {
        await unsaveEvent(event.id);
      } else {
        await toggleSavedEvent(event.id);
      }
      setSaved(!saved);
    } catch {
      setError('Failed to update saved event');
    }
  };

  const ended = event ? isEventEnded(event) : false;
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const tzDiffers = event ? event.timeZone !== userTz : false;

  const dateStr = event
    ? new Date(event.startsAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: userTz,
      })
    : '';

  const timeStr = event
    ? new Date(event.startsAt).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: userTz,
      })
    : '';

  const titleDir = event ? getTextDirection(event.title, event.titleDir) : 'ltr';
  const titleLang = event ? getLangAttr(event.title, event.titleDir) : undefined;
  const descDir = event ? getTextDirection(event.description, event.descriptionDir) : 'ltr';
  const descLang = event ? getLangAttr(event.description, event.descriptionDir) : undefined;
  const imageSrc = event?.bannerUrl && event.bannerUrl.trim() ? event.bannerUrl.trim() : FALLBACK_IMAGE;
  const formatLabel = event ? enumLabel(event.format) : '';
  const organizerName = event?.organizerName?.trim() || '';
  const metaLocation = organizerName || event?.city?.trim() || '';
  const tags = event ? buildTags(event, ended) : [];

  return (
    <div className="event-detail-page">
      {isLoading && (
        <div className="event-detail-loading">
          <div className="event-detail-skeleton" />
        </div>
      )}

      {!isLoading && error && (
        <div className="event-detail-error">
          <EmptyState
            title="Event not found"
            description={error ?? ''}
            actionLabel="Back to events"
            onAction={() => navigate('/')}
          />
        </div>
      )}

      {!isLoading && !error && event && (
        <div className="event-detail">
          <header className="event-detail-header">
            <Link to="/" className="event-detail-back">
              <ArrowLeftIcon size={14} fill="currentColor" />
              <span className="tracking-wide">Back to events</span>
            </Link>
          </header>

          <article className="event-detail-card">
            <div className="event-detail__media">
              <img
                className="event-detail__image"
                src={imageSrc}
                alt={imageSrc === FALLBACK_IMAGE ? '' : `${event.title} banner`}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src.endsWith(FALLBACK_IMAGE)) return;
                  img.src = FALLBACK_IMAGE;
                  img.alt = '';
                }}
              />
            </div>

            <div className="event-detail__content">
              <p className="event-detail__eyebrow">Event details</p>
              <h1 className="event-detail__title" dir={titleDir} lang={titleLang}>{event.title}</h1>

              <div className="event-detail__meta">
                <span>{dateStr}</span>
                <span aria-hidden="true">·</span>
                <span>{timeStr}</span>
                {tzDiffers && (
                  <span className="event-detail__meta-tz">
                    · {formatTimeZoneAbbreviation(event.timeZone)}
                  </span>
                )}
                {metaLocation && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{metaLocation}</span>
                  </>
                )}
              </div>

              <div className="event-detail__pills">
                {tags.map((tag) => (
                  <span
                    key={tag.label}
                    className={`pill ${tag.filled ? 'pill--filled' : 'pill--outlined'}`}
                  >
                    {tag.label}
                  </span>
                ))}
              </div>

              <div className="event-detail__section">
                <h2 className="event-detail__section-title">Description</h2>
                <p className="event-detail__description-text" dir={descDir} lang={descLang}>
                  {event.description}
                </p>
              </div>

              <div className="event-detail__info-grid">
                <div className="event-detail__section">
                  <h2 className="event-detail__section-title">Venue</h2>
                  <p className="event-detail__section-text">
                    {event.format === 'online' ? 'Online' : event.venueOrUrl}
                  </p>
                </div>

                <div className="event-detail__section">
                  <h2 className="event-detail__section-title">Format</h2>
                  <p className="event-detail__section-text">{formatLabel}</p>
                </div>
              </div>

              <div className="event-detail__section event-detail__section--organizer">
                <h2 className="event-detail__section-title">Organizer</h2>
                <p className="event-detail__section-text">{organizerName || 'Not provided'}</p>
                {event.organizerBio ? (
                  <p className="event-detail__organizer-bio">{event.organizerBio}</p>
                ) : null}
                {(event.websiteUrl || event.registrationUrl) ? (
                  <p className="event-detail__organizer-contact">
                    <span className="event-detail__organizer-contact-label">Contact:</span>{' '}
                    <a
                      href={event.websiteUrl ?? event.registrationUrl ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="event-detail__organizer-contact-link"
                    >
                      {event.websiteUrl ?? event.registrationUrl}
                    </a>
                  </p>
                ) : (
                  <p className="event-detail__organizer-contact event-detail__organizer-contact--muted">
                    Contact info not provided.
                  </p>
                )}
              </div>

              <div className="event-detail__actions">
                {event.registrationUrl && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="event-detail__registration-link"
                  >
                    Register
                    <ArrowRightIcon size={14} fill="currentColor" />
                  </a>
                )}

                {(event.websiteUrl || event.registrationUrl) && (
                  <a
                    href={event.websiteUrl ?? event.registrationUrl ?? ''}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="event-detail__website-link"
                  >
                    Visit website
                    <ArrowRightIcon size={14} fill="currentColor" />
                  </a>
                )}

                <button
                  type="button"
                  className={`save-button${saved ? ' is-saved' : ''}`}
                  onClick={toggleSave}
                  disabled={ended}
                  aria-pressed={saved}
                >
                  <BookmarkIcon size={16} fill="currentColor" />
                  <span>{saved ? 'Saved' : 'Save event'}</span>
                </button>

                {isOwner && (
                  <>
                    <button
                      type="button"
                      className="save-button"
                      onClick={() => navigate(`/submit?edit=${event.id}`)}
                    >
                      Edit event
                    </button>
                    <button
                      type="button"
                      className="save-button is-danger"
                      onClick={handleDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete event'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

export default EventDetailPage;

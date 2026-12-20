import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { DateBlock } from '../components/DateBlock';
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon } from '../components/Icons';
import { EmptyState } from '../components/EmptyState';
import { fetchEventById, toggleSavedEvent, unsaveEvent } from '../lib/api';
import { isEventEnded, formatTimeZoneAbbreviation } from '../lib/dates';
import { useAuth } from '../contexts/AuthContext';
import type { Event } from '../types';
import './EventDetail.css';

export function EventDetailPage() {
  const { isAuthenticated } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [saved, setSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const timeStr = event
    ? new Date(event.startsAt).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: userTz,
      })
    : '';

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
              <div className="event-detail__media-placeholder" aria-hidden="true">
                <div className="event-detail__media-icon">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                    <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-9Z" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M8.25 10.25a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" fill="currentColor"/>
                    <path d="M6 16l3.2-3.2a1 1 0 0 1 1.42 0L12 14.17l1.38-1.38a1 1 0 0 1 1.42 0L18 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>

              <div className="event-detail__pills">
                <span className="pill pill--filled">{event.category.replace(/_/g, ' ')}</span>
                <span className="pill pill--outlined">{event.format.replace(/_/g, ' ')}</span>
                {event.city ? <span className="pill pill--outlined">{event.city}</span> : null}
                {ended ? <span className="pill pill--outlined">Ended</span> : null}
              </div>

              <div className="event-detail__date-wrap">
                <DateBlock startsAt={event.startsAt} tone={ended ? 'blush' : 'mint'} />
              </div>
            </div>

            <div className="event-detail__content">
              <p className="event-detail__eyebrow">Event details</p>
              <h1 className="event-detail__title" dir={event.titleDir === 'rtl' ? 'rtl' : undefined}>{event.title}</h1>

              <div className="event-detail__meta">
                <span>{timeStr}</span>
                {tzDiffers && (
                  <span className="event-detail__meta-tz">
                    · {formatTimeZoneAbbreviation(event.timeZone)}
                  </span>
                )}
                <span aria-hidden="true">·</span>
                <span>{event.organizerName ?? 'Organizer'}</span>
              </div>

              <div className="event-detail__section">
                <h2 className="event-detail__section-title">Description</h2>
                <p className="event-detail__description-text" dir={event.descriptionDir === 'rtl' ? 'rtl' : undefined}>
                  {event.description}
                </p>
              </div>

              <div className="event-detail__info-grid">
                <div className="event-detail__section">
                  <h2 className="event-detail__section-title">Venue</h2>
                  <p className="event-detail__section-text">
                    {event.format === 'online' ? 'Online event' : event.venueOrUrl}
                  </p>
                </div>

                <div className="event-detail__section">
                  <h2 className="event-detail__section-title">Format</h2>
                  <p className="event-detail__section-text">{event.format.replace(/_/g, ' ')}</p>
                </div>
              </div>

              <div className="event-detail__section event-detail__section--organizer">
                <h2 className="event-detail__section-title">Organizer</h2>
                <p className="event-detail__section-text">{event.organizerName ?? 'Organizer'}</p>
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
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

export default EventDetailPage;

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { DateBlock } from '../components/DateBlock';
import { BookmarkIcon, ArrowLeftIcon, ArrowRightIcon } from '../components/Icons';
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
            <div className="event-detail__badges">
              <Chip label={event.category.replace(/_/g, ' ')} tone="ink" />
              <Chip label={event.format.replace(/_/g, ' ')} />
              {event.city ? <Chip label={event.city} tone="lemon" /> : null}
              {ended ? <Chip label="Ended" tone="blush" /> : null}
            </div>

            <DateBlock startsAt={event.startsAt} tone={ended ? 'blush' : 'mint'} />

            <div className="event-detail__content">
              <h1 className="event-detail__title">{event.title}</h1>

              <div className="event-detail__meta">
                <span>{timeStr}</span>
                {tzDiffers && (
                  <span className="event-detail__meta-tz">
                    &middot; {formatTimeZoneAbbreviation(event.timeZone)}
                  </span>
                )}
                <span aria-hidden="true">&middot;</span>
                <span>{event.organizerName ?? 'Organizer'}</span>
              </div>

              <div className="event-detail__description">
                <h2 className="event-detail__section-title">Description</h2>
                <p className="event-detail__description-text" dir={event.descriptionDir === 'rtl' ? 'rtl' : undefined}>
                  {event.description}
                </p>
              </div>

              <div className="event-detail__section">
                <h2 className="event-detail__section-title">Venue</h2>
                <p className="event-detail__section-text">
                  {event.format === 'online' ? 'Online event' : event.venueOrUrl}
                </p>
              </div>

              {event.registrationUrl && (
                <div className="event-detail__section">
                  <h2 className="event-detail__section-title">Registration</h2>
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="event-detail__registration-link"
                  >
                    Register
                    <ArrowRightIcon size={14} fill="currentColor" />
                  </a>
                </div>
              )}

              {event.websiteUrl || event.registrationUrl && (
                <div className="event-detail__section">
                  <h2 className="event-detail__section-title">Event Website</h2>
                  <a
                    href={event.websiteUrl ?? event.registrationUrl ?? ''}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="event-detail__website-link"
                  >
                    Visit website
                    <ArrowRightIcon size={14} fill="currentColor" />
                  </a>
                </div>
              )}

              <div className="event-detail__actions">
                <button
                  type="button"
                  className={`save-button${saved ? ' is-saved' : ''}`}
                  onClick={toggleSave}
                  disabled={ended}
                  aria-pressed={saved}
                >
                  <span className="save-button__icon" aria-hidden="true">
                    <BookmarkIcon size={14} fill="currentColor" />
                  </span>
                </button>
                <Button variant="outline" size="sm">
                  <Link to="/">Back to events</Link>
                </Button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

export default EventDetailPage;

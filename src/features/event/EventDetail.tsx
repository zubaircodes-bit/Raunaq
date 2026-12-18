import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../../app/useStore';
import { organizers } from '../../data/seed';
import { formatZoned, generateIcs, isEventPast } from '../../lib/dates';
import { Button } from '../../components/Button';
import './EventDetail.css';

export function EventDetail() {
  const { state, dispatch } = useStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const event = state.events.find((e) => e.id === id);

  if (!event) {
    return (
      <div className="detail" style={{ padding: 'var(--space-4)' }}>
        <h1>Event not found</h1>
        <Button variant="outline" onClick={() => navigate('/')}>
          Back to browse
        </Button>
      </div>
    );
  }

  const past = isEventPast(event);
  const saved = state.user.savedEventIds.includes(event.id);
  const reviewer = state.user.reviewerMode;
  const organizer = organizers.find((o) => o.id === event.organizerId);

  const downloadIcs = () => {
    const ics = generateIcs(event);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.id}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const share = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
  };

  const addReminder = (offset: '1d' | '1h') => {
    dispatch({ type: 'ADD_REMINDER', payload: { eventId: event.id, offset } });
  };

  return (
    <div className="detail" style={{ padding: 'var(--space-4)' }}>
      <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
        <Button variant="outline" size="sm" style={{ marginBottom: 'var(--space-3)' }}>
          &larr; Back to browse
        </Button>
      </Link>

      {past ? <div className="notice notice--past">This event has ended.</div> : null}

      {reviewer && event.status === 'pending' ? (
        <div className="notice notice--pending">
          Pending review &middot; visible only to reviewers.
        </div>
      ) : null}

      <h1>{event.title}</h1>
      <div className="detail__meta">
        <span>
          {formatZoned(event.startsAt, event.timeZone)} &middot;
          {event.timeZone}
        </span>
        <span>{event.category.replace(/_/g, ' ')}</span>
        <span>{event.format.replace(/_/g, ' ')}</span>
        <span>{event.city ?? 'Online'}</span>
      </div>
      <div className="detail__description">
        <h2>About</h2>
        <div style={{ whiteSpace: 'pre-line' }}>{event.description}</div>
      </div>
      <div className="detail__venue">
        <h2>Venue</h2>
        <p>{event.city ? event.venueOrUrl : 'Online event'}</p>
        {event.city && (
          <p>
            {event.venueOrUrl && (
              <a href={event.venueOrUrl} target="_blank" rel="noopener noreferrer">
                View venue
              </a>
            )}
          </p>
        )}
      </div>
      {event.registrationUrl && (
        <div className="detail__registration">
          <a
            href={event.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="detail__registration-link"
          >
            Register &rarr;
          </a>
        </div>
      )}
      {organizer && (
        <div className="detail__organizer">
          <h2>Organizer</h2>
          <Link to={`/organizers/${organizer.id}`}>{organizer.name}</Link>
        </div>
      )}

      <div className="detail__actions">
        <Button
          variant="outline"
          onClick={() => {
            dispatch({
              type: saved ? 'UNSAVE_EVENT' : 'SAVE_EVENT',
              payload: event.id,
            });
          }}
        >
          {saved ? 'Unsave' : 'Save'}
        </Button>
        {!past && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addReminder('1d')}
              style={{ marginLeft: 'var(--space-2)' }}
            >
              Remind 1 day before
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addReminder('1h')}
              style={{ marginLeft: 'var(--space-2)' }}
            >
              Remind 1 hour before
            </Button>
          </>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={downloadIcs}
          style={{ marginLeft: 'var(--space-2)' }}
        >
          Add to calendar
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={share}
          style={{ marginLeft: 'var(--space-2)' }}
        >
          Share
        </Button>
      </div>
    </div>
  );
}

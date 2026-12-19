import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeletonList } from '../components/Skeleton';
import { createStore } from '../data/store';
import { getApprovedEvents } from '../data/seed';
import { useAuth } from '../contexts/AuthContext';
import { sortEventsByStartDate, isEventEnded } from '../lib/dates';
import { Button } from '../components/Button';
import { ArrowLeftIcon } from '../components/Icons';
import './Saved.css';

const store = createStore(getApprovedEvents());

export function SavedPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="saved-page">
        <header className="saved-header">
          <div className="saved-header__brand">
            <span className="saved-header__brand-text">Raunaq</span>
            <span className="saved-header__brand-dot">·</span>
            <span className="saved-header__brand-sub">Pakistan</span>
          </div>
          <Link to="/" className="saved-header__back">
            <ArrowLeftIcon size={14} fill="currentColor" />
            <span className="tracking-wide">Back to events</span>
          </Link>
        </header>
        <main className="saved-main">
          <div className="submit-auth-prompt">
            <h1>Sign in to see your saved events</h1>
            <p>Events you save are tied to your account. Please sign in to continue.</p>
            <Button variant="primary" onClick={() => navigate('/signin')}>
              Sign in
            </Button>
          </div>
        </main>
      </div>
    );
  }

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const savedIds = store.state.user.savedEventIds;
  const allEvents = getApprovedEvents();
  const savedEvents = allEvents.filter((e) => savedIds.includes(e.id));
  const sorted = sortEventsByStartDate(savedEvents);

  return (
    <div className="saved-page">
      <header className="saved-header">
        <div className="saved-header__brand">
          <span className="saved-header__brand-text">Raunaq</span>
          <span className="saved-header__brand-dot">·</span>
          <span className="saved-header__brand-sub">Pakistan</span>
        </div>
        <Link to="/" className="saved-header__back">
          <ArrowLeftIcon size={14} fill="currentColor" />
          <span className="tracking-wide">Back to events</span>
        </Link>
      </header>

      <main className="saved-main">
        <h1 className="saved-title">Saved Events</h1>
        <p className="saved-subtitle">
          Events you've saved will appear here. Tap the save button on any event card to save it.
        </p>

        {isLoading && (
          <div className="saved-loading">
            <CardSkeletonList count={3} />
          </div>
        )}

        {!isLoading && error && (
          <div className="saved-error">
            <EmptyState
              title="Something went wrong"
              description={error ?? ''}
              actionLabel="Try again"
              onAction={() => {
                setError(null);
                setIsLoading(true);
                setTimeout(() => setIsLoading(false), 500);
              }}
            />
          </div>
        )}

        {!isLoading && !error && sorted.length === 0 && (
          <div className="saved-empty">
            <EmptyState
              title="No saved events yet"
              description="Save events you're interested in by tapping the save button on any event card."
              actionLabel="Browse events"
              onAction={() => {}}
            />
          </div>
        )}

        {!isLoading && !error && sorted.length > 0 && (
          <div className="saved-grid">
            {sorted.map((event) => {
              const saved = savedIds.includes(event.id);
              const ended = isEventEnded(event);
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  saved={saved}
                  onToggleSave={() => {
                    store.dispatch({ type: 'UNSAVE_EVENT', payload: event.id });
                  }}
                  ended={ended}
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default SavedPage;
